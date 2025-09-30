import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  inject,
  OnInit,
} from '@angular/core';
import {
  NgbDatepickerModule,
  NgbDateStruct,
  NgbDropdownModule,
  NgbModal,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { AsyncPipe, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { map, Observable, tap } from 'rxjs';

import {
  BienesSedeAlmacenDto,
  UpdateBienesSedeAlmacenDto,
} from '../../../Dto/BienessedealmacenDto';
import { BienesSedeAlmacenService } from '../../../services/bienessedealmacen.service';
import { AlmacenService } from '@/src/app/features/infraestructura/services/Almacen.service';
import { AlmacenDto } from '@/src/app/features/infraestructura/Dto/Almcacen.Dto';

import { MensajeService } from '../../../services/eventos.service';
import {
  ModalEditarAsignaCampamentocionComponent,
  ModalEliminarAsignacionCampamentoComponent,
} from './Acciones/accionesCampamento';
import { RecepcionBienesService } from '../../../services/RecepcionBienes.service';
import { RecepcionBienesCampamento } from '@/src/app/features/Campamentos/Dto/RecepcionBienesCampamentoDto';
import { RecepcionBienesCampamentoService } from '@/src/app/features/Campamentos/services/RecepcionBienesCampamento.service';
import { MermaCampamentoDto } from '@/src/app/features/Campamentos/Dto/MermaCampamentoDto';
import { MermaCampamentoService } from '@/src/app/features/Campamentos/services/MermaCampamento.service';

@Component({
  selector: 'app-tabla-listado-campamentos',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AsyncPipe,
    NgbPaginationModule,
    NgbDropdownModule,
    NgbDatepickerModule,
  ],
  templateUrl: './tablaListadoCampametos.html',
  styleUrls: ['./tablaListadoCampametos.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TablaListadoCampametos implements OnInit {
  bienesPorSede$!: Observable<BienesSedeAlmacenDto[]>;

  bienesPorSedeConfirmacion$!: Observable<BienesSedeAlmacenDto[]>;

  recempcionbienescampamento$!: Observable<RecepcionBienesCampamento[]>;

  searchTerm = '';
  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;

  almacenes: AlmacenDto[] = []; // 👈 no como {} ni null
  recepcion: RecepcionBienesCampamento[] = []; /////cargar aca la observable
  almacenSeleccionado: number | null = null;
  public serviceRecepcion = inject(RecepcionBienesService);
  public serviceRecepcioncampamento = inject(RecepcionBienesCampamentoService);
  page = 1;
  pageSize = 10;
  totalBienesPorSede = 0;

  pageConfirmacion = 1;
  pageSizeConfirmacion = 10;
  totalBienesPorSedeconfirmacion = 0;

  /////merma
  merma: MermaCampamentoDto[] = [];

  // filtros
  searchTermMerma: string = '';
  selectedAlmacenMerma: number | null = null;
  fechaInicioMerma: NgbDateStruct | null = null;
  fechaFinMerma: NgbDateStruct | null = null;

  // paginación
  pageMerma: number = 1;
  pageSizeMerma: number = 5;
  totalRegistrosMerma: number = 0;

  constructor(
    private bienesService: BienesSedeAlmacenService,
    private modalService: NgbModal,
    private alamacenesService: AlmacenService,
    private mensajeService: MensajeService,
    private mermaService: MermaCampamentoService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarAlmacenes();
    this.cargarBienesPorSede();
    this.cargarBienesPorSedeConfir();
    this.cargarRecepciones();

    this.cargarMermas();
  }

  cargarRecepciones() {
    if (!this.almacenSeleccionado) return;

    this.recempcionbienescampamento$ = this.serviceRecepcioncampamento.getPendientes(
      this.almacenSeleccionado,
    );
  }

  cargarAlmacenes() {
    this.alamacenesService.getAlmacenesCampamentos().subscribe({
      next: (data) => {
        this.almacenes = data;
        console.log('Almacenes de campamentos cargados:', this.almacenes);
        this.cdr.markForCheck();
      },
      error: (err) => console.error('Error al cargar almacenes', err),
    });
  }

  onRecepcionConfirmada(idRecepcion: number) {
    console.log('Item confirmado con id:', idRecepcion);

    this.cargarBienesPorSedeConfir();
  }

  onAlmacenChange() {
    this.page = 1;

    this.cargarBienesPorSede();
  }

  onAlmacenChangeconfir() {
    this.pageConfirmacion = 1;

    this.cargarBienesPorSedeConfir();
    this.cargarRecepciones();
  }

  cargarBienesPorSede() {
    const fechaInicioStr = this.fechaInicio ? this.formatDateStruct(this.fechaInicio) : null;
    const fechaFinStr = this.fechaFin ? this.formatDateStruct(this.fechaFin) : null;

    this.bienesPorSede$ = this.bienesService
      .getPaged(
        this.searchTerm,
        this.almacenSeleccionado,
        fechaInicioStr,
        fechaFinStr,
        this.page,
        this.pageSize,
      )
      .pipe(
        tap((resp) => (this.totalBienesPorSede = resp.totalCount)),
        map((resp) => resp.items), // 👈 nos quedamos solo con los items
      );

    this.cdr.detectChanges();
  }

  cargarBienesPorSedeConfir() {
    const fechaInicioStr = this.fechaInicio ? this.formatDateStruct(this.fechaInicio) : null;
    const fechaFinStr = this.fechaFin ? this.formatDateStruct(this.fechaFin) : null;

    this.bienesPorSedeConfirmacion$ = this.bienesService
      .getPagedConfirm(
        this.searchTerm,
        this.almacenSeleccionado,
        fechaInicioStr,
        fechaFinStr,
        this.pageConfirmacion,
        this.pageSizeConfirmacion,
      )
      .pipe(
        tap((resp) => (this.totalBienesPorSedeconfirmacion = resp.totalCount)),
        map((resp) => resp.items),
      );

    this.cdr.detectChanges();
  }

  onDateRangeChange(): void {
    this.page = 1;
    this.cargarBienesPorSede();
  }

  formatDateStruct(date: NgbDateStruct | null): string {
    if (!date) return '';
    const m = String(date.month).padStart(2, '0');
    const d = String(date.day).padStart(2, '0');
    return `${date.year}-${m}-${d}`;
  }

  formatDateFromBackend(fecha?: string): string {
    if (!fecha) return '-';
    const d = new Date(fecha);

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();

    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    const hoursStr = String(hours).padStart(2, '0');

    return `${day}/${month}/${year} ${hoursStr}:${minutes}:${seconds} ${ampm}`;
  }

  // ✅ MÉTODO EDITAR CORREGIDO
  editarBSA(asignacion: BienesSedeAlmacenDto) {
    const modalRef = this.modalService.open(ModalEditarAsignaCampamentocionComponent, {
      size: 'lg',
      backdrop: 'static',
    });

    // Pasar la asignación real al modal
    modalRef.componentInstance.asignacion = asignacion;

    modalRef.closed.subscribe((resultado: UpdateBienesSedeAlmacenDto) => {
      if (resultado) {
        console.log('✅ Asignación a actualizar:', resultado);

        // Llamar al servicio de actualización
        this.bienesService.update(asignacion.idBsa, resultado).subscribe({
          next: () => {
            this.cargarBienesPorSede();
            this.serviceRecepcion.getStockBajo();
            this.mensajeService.exito('Asignación actualizada correctamente');
          },
          error: (err) => {
            console.error('Error actualizando la asignación:', err);
            this.mensajeService.error('No se pudo actualizar la asignación');
          },
        });
      }
    });
  }

  eliminarBSA(asignacion: BienesSedeAlmacenDto) {
    const modalRef = this.modalService.open(ModalEliminarAsignacionCampamentoComponent, {
      backdrop: 'static',
      keyboard: false,
    });

    modalRef.componentInstance.asignacion = asignacion;

    modalRef.closed.subscribe((resultado) => {
      console.log('[Padre] Valor recibido al cerrar modal:', resultado);
      if (resultado) {
        this.cargarBienesPorSede(); // 🔹 refresca la tabla
      }
    });
  }

  cargarMermas() {
    const fechaInicioStr = this.fechaInicioMerma
      ? this.formatDateStruct(this.fechaInicioMerma)
      : null;
    const fechaFinStr = this.fechaFinMerma ? this.formatDateStruct(this.fechaFinMerma) : null;

    this.mermaService
      .buscarMermas(
        this.selectedAlmacenMerma,
        this.searchTermMerma,
        fechaInicioStr,
        fechaFinStr,
        this.pageMerma,
        this.pageSizeMerma,
      )
      .subscribe({
        next: (resp) => {
          this.merma = resp.data;
          this.totalRegistrosMerma = resp.total;
          this.cdr.markForCheck();
        },
        error: (err) => console.error('Error cargando mermas', err),
      });
  }

  onAlmacenChangeMerma() {
    this.pageMerma = 1;
    this.cargarMermas();
  }

  onDateRangeChangeMerma() {
    this.pageMerma = 1;
    this.cargarMermas();
  }
}
