import { Component, inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import {
  NgbModule,
  NgbPaginationModule,
  NgbTypeaheadModule,
  NgbModal,
  NgbModalConfig,
} from '@ng-bootstrap/ng-bootstrap';
import { RecargaService } from '../../services/Reload.service';
import { ModalService } from '../../services/modal.service';
import { AsignacionBien } from './asignacionBienes/ModalAsignacionSedePrincipal/asignacion-bien';
import { Modalactualizarbien } from './almacen/modalactualizarbien/modalactualizarbien';
import { RegistroBien } from './almacen/Modal-registro-bien/registro-bien';
import { ModalSubirBien } from './almacen/modal-subir-bien/modal-subir-bien';
import { RecepcionBienesService } from '../../services/RecepcionBienes.service';
import { RecepcionBinesDto } from '../../Dto/RecepcionBinesDto';
import { ModalBajoStock } from './ModalBajoStock';
import { MensajeService } from '../../services/eventos.service';
import { combineLatest, Subscription, take } from 'rxjs';
import { takeUntil } from 'rxjs';
import { Subject } from 'rxjs';
import { AuthService } from '../../../Aut/services/Auth.service';
import { ControlStockCategoriaService } from '../../services/ControlStockCategoria.service';

@Component({
  selector: 'app-areaBienes',
  standalone: true,
  imports: [
    FormsModule,
    ReactiveFormsModule,
    CommonModule,
    NgbModule,
    NgbTypeaheadModule,
    NgbPaginationModule,
    RouterLink,
    RouterOutlet,
  ],
  templateUrl: './areaBienes.html',
  styleUrls: ['./areaBienes.css'],
  providers: [NgbModalConfig, NgbModal],
})
export class AreaBines implements OnInit {
  // Servicio
  private _RecepcionBienService = inject(RecepcionBienesService);
  private _mensajes = inject(MensajeService);

  // Variables
  listaRegistros: RecepcionBinesDto[] = [];
  stockBajo: RecepcionBinesDto[] = [];
  mostrarAlerta = false;

  private destroy$ = new Subject<void>();
  // Paginación
  pageAlmacen = 1;
  pageSizeAlmacen = 5;
  collectionSizeAlmacen = 0;

  // Búsqueda y filtro
  searchTerm: string = '';
  filtrarStockBajo: boolean = false;
  role: string = '';
  private roleSub: Subscription | undefined;

  configuracionActiva: boolean = true;

  constructor(
    config: NgbModalConfig,
    private modalService: NgbModal,
    private customModalService: ModalService,
    private router: Router,
    private fb: FormBuilder,
    private recargaService: RecargaService,
    private cdr: ChangeDetectorRef,
    public authService: AuthService,
    private controlStockCategoriaService: ControlStockCategoriaService,
  ) {}

  ngOnInit() {
    this.roleSub = this.authService.role$.subscribe((role) => {
      this.role = role ?? '';
      this.cdr.detectChanges();
    });
    // Suscripción a eventos de abrir modal
    this.customModalService.abrirAsignacionBien$.subscribe(() => {
      this.abrirModalAsignacion();
    });

    // Recuperar estado guardado
  const configuracionGuardada = localStorage.getItem('configuracionActiva');
  const estadoInicial = configuracionGuardada !== null ? JSON.parse(configuracionGuardada) : true;
  
  // Aplicar al servicio
  this.configuracionActiva = estadoInicial;
  this._RecepcionBienService.setConfiguracionActiva(estadoInicial);



    // Combinar configurador activo + stockBajo
    combineLatest([
      this._RecepcionBienService.configuracionActiva$,
      this._RecepcionBienService.stockBajo$,
    ])
      .pipe(takeUntil(this.destroy$))
      .subscribe(([activo, bajos]) => {
        this.stockBajo = bajos;

        if (!activo) {
          this.mostrarAlerta = false;
        } else {
          // Mostrar alerta solo si hay stock bajo
          this.mostrarAlerta = bajos.length > 0;

          // Recargar stock bajo si activado
          const idAlmacen = 1;
          this._RecepcionBienService.getStockBajo(undefined, idAlmacen);
        }

        this.cdr.detectChanges();
      });

    // Cargar registros paginados
    this.cargarRegistrosPaginados();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.roleSub?.unsubscribe();
  }

  // ---------------- Modales ---------------- //
  abrirModalAsignacion() {
    const modalRef = this.modalService.open(AsignacionBien, {
      size: 'lg',
      backdrop: 'static',
    });

    modalRef.result.then(
      (resultado) => {
        if (resultado) console.log('✅ Bien asignado:', resultado);
      },
      () => console.log('❌ Modal cerrado sin asignar'),
    );
  }

  AbrirRegistrarNuevo() {
    const modalRef = this.modalService.open(RegistroBien, {
      size: 'lg',
      centered: true,
      scrollable: true,
      windowClass: 'registroBienModal',
    });

    modalRef.result.then(
      (result) => console.log('Modal cerrado con:', result),
      (reason) => console.log('Modal dismissed', reason),
    );
  }

  AbrirActualizar() {
    const modalRef = this.modalService.open(Modalactualizarbien, {
      size: 'lg',
      backdrop: 'static',
    });

    modalRef.result.then(
      (resultado) => {
        if (resultado) this.cargarRegistrosPaginados();
      },
      () => {},
    );
  }

  SubirExcel() {
    const modalRef = this.modalService.open(ModalSubirBien, {
      backdrop: 'static',
      windowClass: 'modal-super-grande',
    });

    // Nos suscribimos al evento del modal que ahora emite { idLote, nombre }
    modalRef.componentInstance.loteSubido?.subscribe(
      ({ idLote, nombre }: { idLote: string; nombre: string }) => {
        console.log('[ÁreaBien] Nuevo lote recibido del modal:', { idLote, nombre });

        // 🔹 Guardamos el lote con nombre en el servicio
        this._RecepcionBienService.agregarLote({ idLote, nombre });

        // 🔹 Refrescar la tabla si es necesario
        this._RecepcionBienService.refrescarTabla$.next();
      },
    );
  }

  // ---------------- Paginación y filtrado ---------------- //
  cargarRegistrosPaginados() {
    // Actualizar propiedades internas del servicio
    this._RecepcionBienService.page = this.pageAlmacen;
    this._RecepcionBienService.pageSize = this.pageSizeAlmacen;
    this._RecepcionBienService.searchTerm = this.searchTerm;
    this._RecepcionBienService.filtrarStockBajo = this.filtrarStockBajo;

    this._RecepcionBienService.getRegistrosPaginados().subscribe({
      next: () => {
        // ✅ Usar getValue() directamente sobre el BehaviorSubject
        this.listaRegistros = this._RecepcionBienService._registros.getValue();
        this.collectionSizeAlmacen = this._RecepcionBienService._total.getValue();
      },
      error: (err) => console.error('Error cargando registros paginados', err),
    });
  }

  cambiarPagina(page: number) {
    this.pageAlmacen = page;
    this.cargarRegistrosPaginados();
  }

  cambiarPageSize(pageSize: number) {
    this.pageSizeAlmacen = pageSize;
    this.pageAlmacen = 1;
    this.cargarRegistrosPaginados();
  }

  buscarBien(filtro: string) {
    this.searchTerm = filtro;
    this.pageAlmacen = 1;
    this.cargarRegistrosPaginados();
  }

  toggleStockBajo(filtrar: boolean) {
    this.filtrarStockBajo = filtrar;
    this.pageAlmacen = 1;
    this.cargarRegistrosPaginados();
  }

  MostarBajoStock() {
    if (!this.stockBajo.length) {
      this._mensajes.info('No hay productos con stock bajo');
      return;
    }
    const modalRef = this.modalService.open(ModalBajoStock, {  windowClass: 'modal-super-grande', backdrop: 'static' });
    modalRef.componentInstance.bienesBajoStock = [...this.stockBajo];
  }
}
