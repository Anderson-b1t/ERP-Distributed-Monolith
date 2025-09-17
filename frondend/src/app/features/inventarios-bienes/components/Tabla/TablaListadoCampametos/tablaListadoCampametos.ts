import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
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
import { BienesSedeAlmacenService, PagedResult } from '../../../services/bienessedealmacen.service';
import { AlmacenService } from '@/src/app/features/infraestructura/services/Almacen.service';
import { AlmacenDto } from '@/src/app/features/infraestructura/Dto/Almcacen.Dto';

import {
  ModalEditarAsignaCampamentocionComponent,
  ModalEliminarAsignacionCampamentoComponent,
} from './Acciones/acciones';
import { MensajeService } from '../../../services/eventos.service';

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
})
export class TablaListadoCampametos implements OnInit {
  bienesPorSede$!: Observable<BienesSedeAlmacenDto[]>;

  searchTerm = '';
  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;

  almacenes: AlmacenDto[] = []; // 👈 no como {} ni null

  almacenSeleccionado: number | null = null;

  page = 1;
  pageSize = 10;
  totalBienesPorSede = 0;

  constructor(
    private bienesService: BienesSedeAlmacenService,
    private modalService: NgbModal,
    private alamacenesService: AlmacenService,
    private mensajeService: MensajeService,

    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    this.cargarAlmacenes();
    this.cargarBienesPorSede();
  }

  cargarAlmacenes() {
    this.alamacenesService.getAll().subscribe({
      next: (data) => {
        console.log('Almacenes cargados:', data); // ahora sí será un array
        this.almacenes = data;
      },
      error: (err) => console.error('Error al cargar almacenes', err),
    });
  }

  onAlmacenChange() {
    this.page = 1;
    this.cargarBienesPorSede();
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

    return `${month}/${day}/${year} ${hoursStr}:${minutes}:${seconds} ${ampm}`;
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

 
eliminarBSA(item: BienesSedeAlmacenDto) {
  const modalRef = this.modalService.open(ModalEliminarAsignacionCampamentoComponent, {
    size: 'sm',
    backdrop: 'static',
  });

  // Pasar el bien real al modal
  modalRef.componentInstance.asignacion = item;

  modalRef.closed.subscribe((eliminado) => {
    if (eliminado) {
      this.cargarBienesPorSede();
    }
  });
}

}
