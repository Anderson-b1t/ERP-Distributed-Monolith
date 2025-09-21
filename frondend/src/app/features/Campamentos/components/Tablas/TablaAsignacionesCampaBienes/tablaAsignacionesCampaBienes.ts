import { AsignarBienDto, UpdateAsignarBienDto } from '@/src/app/features/inventarios-bienes/Dto/AsignarBienDto';
import { AsignarBienService } from '@/src/app/features/inventarios-bienes/services/asignacion.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  NgbDatepickerModule,
  NgbDropdownModule,
  NgbModal,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { BehaviorSubject } from 'rxjs';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { ModalEditarAsignacionComponent, ModalEliminarAsignacionComponent } from '@/src/app/features/inventarios-bienes/components/Tabla/TablaListadoAsignaciones/Acciones/acciones';

@Component({
  selector: 'app-tablaAsignacionesCampaBienes',
  templateUrl: './tablaAsignacionesCampaBienes.html',
  styleUrls: ['./tablaAsignacionesCampaBienes.css'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NgbPaginationModule,
    NgbDropdownModule,
    NgbDatepickerModule
  ],
})
export class TablaAsignacionesCampaBienes implements OnInit {
  private servicioAsignacion = inject(AsignarBienService);
  private cdr = inject(ChangeDetectorRef);

  asignaciones: AsignarBienDto[] = [];
  page = 1;
  pageSize = 10;
  totalCount = 0;
  searchTerm = '';
  fechaInicio?: string;
  fechaFin?: string;
  idAlmacen!: number;

  constructor(private authService: AuthService,
     private modalService: NgbModal
  ) {}

  ngOnInit(): void {
    const almacen = this.authService.getIdAlmacen();
    if (!almacen) {
      console.error('No se encontró el almacén del usuario logueado.');
      return;
    }
    this.idAlmacen = almacen;
    this.cargarAsignaciones();
  }

  cargarAsignaciones() {
    // Pasamos directamente el idAlmacen del usuario logueado
    this.servicioAsignacion
      .getAsignacionesPaginadas(
        this.page,
        this.pageSize,
        this.idAlmacen,
        this.searchTerm,
        this.fechaInicio,
        this.fechaFin
      )
      .subscribe({
        next: (res) => {
          this.asignaciones = res.data;
          this.totalCount = res.total;
          this.cdr.detectChanges();
        },
        error: (err) => console.error('❌ Error al cargar asignaciones', err),
      });
  }

  onPageChange(newPage: number) {
    this.page = newPage;
    this.cargarAsignaciones();
  }


  limpiarFechas() {
  this.fechaInicio = undefined;
  this.fechaFin = undefined;
  this.page = 1; // reinicia la paginación
  this.cargarAsignaciones(); // vuelve a cargar la tabla completa
}


  editarAsignacion(item: AsignarBienDto) {
    const modalRef = this.modalService.open(ModalEditarAsignacionComponent, {
      size: 'lg',
      backdrop: 'static',
    });

    modalRef.componentInstance.asignacion = item;

    modalRef.closed.subscribe((resultado: UpdateAsignarBienDto) => {
      if (resultado) {
        console.log('✅ Asignación actualizada (DTO):', resultado);

        // Llamamos al servicio pasando el ID de la asignación y el DTO
        this.servicioAsignacion.updateAsignacion(item.idAsignacionBien, resultado).subscribe({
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

  eliminarAsignacion(item: AsignarBienDto) {
    const modalRef = this.modalService.open(ModalEliminarAsignacionComponent, {
      size: 'sm',
      backdrop: 'static',
    });

    modalRef.componentInstance.bien = item;

    modalRef.closed.subscribe((eliminado) => {
      if (eliminado) {
        this.cargarAsignaciones(); // refresca la tabla
      }
    });
  }

}
