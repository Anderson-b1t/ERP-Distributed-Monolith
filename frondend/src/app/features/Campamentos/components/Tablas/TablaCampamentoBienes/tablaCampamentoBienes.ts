import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NgbDatepickerModule,
  NgbDropdownModule,
  NgbModal,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject } from 'rxjs';

import { BienesCampamentosDto } from '../../../Dto/BienesCampamentosDto';
import {
  BienesCampamentoService,
  PaginacionResponse,
} from '../../../services/BienesCampamentos.service';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { MensajeService } from '@/src/app/core/services/eventos.service';
import { AsignarBienService } from '@/src/app/features/inventarios-bienes/services/asignacion.service';
import { AsignacionBien } from '@/src/app/features/inventarios-bienes/pages/AreaBienes/asignacionBienes/ModalAsignacionSedePrincipal/asignacion-bien';
import { RecepcionBienesService } from '@/src/app/features/inventarios-bienes/services/RecepcionBienes.service';
import { RecepcionEventService } from '../../../services/RecepcionEvent.service';

@Component({
  selector: 'app-tablaCampamentoBienes',
  templateUrl: './tablaCampamentoBienes.html',
  styleUrls: ['./tablaCampamentoBienes.css'],
  standalone: true,
  imports: [CommonModule, FormsModule, NgbPaginationModule, NgbDropdownModule, NgbDatepickerModule],
})
export class TablaCampamentoBienesComponent implements OnInit {
  bienes$ = new BehaviorSubject<BienesCampamentosDto[]>([]);
  total$ = new BehaviorSubject<number>(0);

  page = 1;
  pageSize = 10;
  searchTerm = '';

  filtrarStockBajo: boolean = false;
  idAlmacen!: number;

  // Selección de bienes
  seleccionados: number[] = [];
  bienSeleccionado: BienesCampamentosDto | null = null;
  todosSeleccionados = false;

  constructor(
    private service: BienesCampamentoService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService,
    private asignarBienService: AsignarBienService,
    private _mensajeService: MensajeService,
    private modalService: NgbModal,
    private recepcionEvent: RecepcionEventService,
  ) {}

  ngOnInit(): void {
    const almacen = this.authService.getIdAlmacen();
    if (!almacen) {
      console.error('No se encontró el almacén del usuario logueado.');
      return;
    }
    this.idAlmacen = almacen;
    this.cargarDatos();
    this.recepcionEvent.recepcionConfirmada$.subscribe((idRecepcion) => {
      console.log('Recepción confirmada, recargando tabla...', idRecepcion);
      this.cargarDatos();
    });
  }

  cargarDatos(): void {
    console.log('Enviando al backend:', {
      page: this.page,
      pageSize: this.pageSize,
      searchTerm: this.searchTerm,
      filtrarStockBajo: this.filtrarStockBajo,
    });

    this.service
      .getRegistrosPaginados(
        this.page,
        this.pageSize,
        this.idAlmacen,
        this.searchTerm,
        this.filtrarStockBajo,
      )
      .subscribe((res: PaginacionResponse) => {
        const bienesSoloImagen = res.registros.map((b) => ({
          ...b,
          imagen: this.service.getImagenCompleta(this.service.getNombreArchivo(b.imagen)),
        }));

        this.bienes$.next(bienesSoloImagen);
        this.total$.next(res.total);
        this.cdr.detectChanges();
      });
  }

  onDateRangeChange(): void {
    this.page = 1;
    this.cargarDatos();
  }

  cambiarPageSize(size: number): void {
    this.pageSize = size;
    this.page = 1;
    this.cargarDatos();
  }

  formatDateFromBackend(dateStr?: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  }

  // ---------------- Métodos de selección ----------------

  seleccionarBien(bien: BienesCampamentosDto) {
    // No permitir seleccionar fila si hay checkboxes marcados
    if (this.seleccionados.length > 0) return;

    if (this.bienSeleccionado?.id_Bienes === bien.id_Bienes) {
      this.bienSeleccionado = null;
    } else {
      this.bienSeleccionado = bien;
      console.log('Bien seleccionado:', bien.id_Bienes);
    }
  }

  toggleCheck(bien: BienesCampamentosDto, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      this.seleccionados.push(bien.id_Bienes);
      this.bienSeleccionado = null;
    } else {
      this.seleccionados = this.seleccionados.filter((id) => id !== bien.id_Bienes);
    }

    this.todosSeleccionados = this.seleccionados.length === (this.bienes$.value?.length || 0);
  }

  onToggleAll(event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;

    if (checked) {
      this.seleccionados = this.bienes$.value.map((b) => b.id_Bienes);
      this.bienSeleccionado = null;
    } else {
      this.seleccionados = [];
    }

    this.todosSeleccionados = checked;
  }

  // ---------------- Asignación de bienes ----------------

  AsignarBienSeleccionado(): void {
    if (!this.bienSeleccionado) return;
    this.AsignarBien(this.bienSeleccionado);
  }

  AsignarBien(bien: BienesCampamentosDto, event?: Event) {
    if (event) event.stopPropagation();

    this.bienSeleccionado = bien;
    console.log('Abriendo modal para el bien:', bien.nombre);

    const modalRef = this.modalService.open(AsignacionBien, {
      size: 'lg',
      backdrop: 'static',
      windowClass: 'modal-asignacion',
    });

    modalRef.componentInstance.bienEncontrado = bien;

    modalRef.result.then(
      (asignacion) => {
        if (asignacion) {
          bien.cantidadTotal = (bien.cantidadTotal ?? 0) - (asignacion.cantidadEntregada || 0);
          this.bienSeleccionado = null;
          this.cdr.detectChanges();
          this.cargarDatos();
          
        }
      },
      (reason) => {
        console.log('Modal descartado, razón:', reason);
        this._mensajeService.info('Asignación cancelada');
      },
    );
  }

  puedeAsignar(): boolean {
    return this.seleccionados.length > 0 || !!this.bienSeleccionado;
  }

  onRecepcionConfirmada(idRecepcion: number) {
    // Opción 1: recargar toda la tabla
    this.cargarDatos();
  }
}
