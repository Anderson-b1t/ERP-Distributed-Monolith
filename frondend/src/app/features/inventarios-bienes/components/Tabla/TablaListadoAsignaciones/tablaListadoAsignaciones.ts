import { Component, OnInit } from '@angular/core';
import {
  NgbDatepickerModule,
  NgbDateStruct,
  NgbDropdownModule,
  NgbModal,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { AsyncPipe, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AsignarBienDto, UpdateAsignarBienDto } from '../../../Dto/AsignarBienDto';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { AsignarBienService } from '../../../services/asignacion.service';
import {
  ModalEditarAsignacionComponent,
  ModalEliminarAsignacionComponent,
} from './Acciones/acciones';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';

@Component({
  selector: 'app-tabla-listado-asignaciones',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    AsyncPipe,
    NgbPaginationModule,
    NgbDropdownModule,
    NgbDatepickerModule,
  ],
  templateUrl: './tablaListadoAsignaciones.html',
  styleUrl: './tablaListadoAsignaciones.css',
})
export class TablaListadoAsignaciones implements OnInit {
  asignaciones$!: Observable<AsignarBienDto[]>;

  searchTerm = '';
  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;

  page = 1;
  pageSize = 10;

  totalCount = 0;

idAlmacen: number | null = null;


  constructor(
    private asignarBienService: AsignarBienService,
    private modalService: NgbModal,
    private authService: AuthService,
  ) {}

ngOnInit(): void {
  this.idAlmacen = this.authService.getIdAlmacenTo();
  console.log('🔹 Usuario logueado - idAlmacen:', this.idAlmacen, 'rol:', this.authService.getRole());
  this.cargarAsignaciones();
}


cargarAsignaciones() {
  const fechaInicioStr = this.fechaInicio ? this.formatDateStruct(this.fechaInicio) : undefined;
  const fechaFinStr = this.fechaFin ? this.formatDateStruct(this.fechaFin) : undefined;

  const rol = this.authService.getRole();

  // Solo traer todo si admin y idAlmacen === null
  const idAlmacenFiltro: number | null =
    rol === 'Administrador' && this.idAlmacen === null
      ? null
      : this.idAlmacen;

  console.log('🔹 Cargando asignaciones con idAlmacenFiltro:', idAlmacenFiltro);

  this.asignaciones$ = this.asignarBienService
    .getAsignacionesPaginadas(
      this.page,
      this.pageSize,
      idAlmacenFiltro,
      this.searchTerm,
      fechaInicioStr,
      fechaFinStr
    )
    .pipe(
      tap((resp) => {
        this.totalCount = resp.total;
        console.log('🔹 Respuesta del servidor:', resp);
      }),
      map((resp) => resp.data)
    );
}



  onDateRangeChange(): void {
    this.page = 1;
    this.cargarAsignaciones();
  }

  formatDateFromBackend(fecha?: string): string {
    if (!fecha) return '-';
    const d = new Date(fecha);

    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0'); // Mes empieza en 0
    const year = d.getFullYear();

    let hours = d.getHours();
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');

    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12; // Si es 0, poner 12
    const hoursStr = String(hours).padStart(2, '0');

    return `${day}/${month}/${year} ${hoursStr}:${minutes}:${seconds} ${ampm}`;
  }

  formatDateStruct(date: NgbDateStruct | null): string {
    if (!date) return '';
    const m = String(date.month).padStart(2, '0');
    const d = String(date.day).padStart(2, '0');
    return `${date.year}-${m}-${d}`;
  }

  editarAsignacion(asignacion: AsignarBienDto) {
    const modalRef = this.modalService.open(ModalEditarAsignacionComponent, {
      size: 'lg',
      backdrop: 'static',
    });

    modalRef.componentInstance.asignacion = asignacion;

    modalRef.closed.subscribe((resultado: UpdateAsignarBienDto) => {
      if (resultado) {
        console.log('✅ Asignación actualizada (DTO):', resultado);

        // Llamamos al servicio pasando el ID de la asignación y el DTO
        this.asignarBienService.updateAsignacion(asignacion.idAsignacionBien, resultado).subscribe({
          next: () => {
            this.cargarAsignaciones(); // refresca la tabla con los nuevos datos
          },
          error: (err) => {
            console.error('Error actualizando la asignación:', err);
            alert('No se pudo actualizar la asignación');
          },
        });
      }
    });
  }

  eliminarAsignacion(asignacion: AsignarBienDto) {
    const modalRef = this.modalService.open(ModalEliminarAsignacionComponent, {
      size: 'sm',
      backdrop: 'static',
    });

    modalRef.componentInstance.bien = asignacion;

    modalRef.closed.subscribe((eliminado) => {
      if (eliminado) {
        this.cargarAsignaciones(); // refresca la tabla
      }
    });
  }
}
