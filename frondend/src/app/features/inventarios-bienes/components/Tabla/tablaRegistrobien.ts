import { Component, QueryList, ViewChildren, inject } from '@angular/core';
import { DecimalPipe, AsyncPipe, DatePipe, CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  NgbDropdownModule,
  NgbHighlight,
  NgbModal,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { RegistroBienService } from '../../services/registroBIen.service';
import { MensajeService } from '../../services/eventos.service';
import { NgbdSortableHeader, SortEvent } from './sortable.directive';
import { Modalactualizarbien } from 'src/app/features/inventarios-bienes/pages/AreaBienes/almacen/modalactualizarbien/modalactualizarbien';
import { map } from 'rxjs';
import { ModalEditar, ModalEliminar } from '../../pages/AreaBienes/acciones/acciones';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
import { AsignacionBien } from 'src/app/features/inventarios-bienes/pages/AreaBienes/asignacionBienes/ModalAsignacionSedePrincipal/asignacion-bien';


@Component({
  selector: 'app-tabla-registrobien',
  templateUrl: './tablaRegistrobien.html',
  styleUrls: ['./tablaRegistrobien.css'],
  standalone: true,
  imports: [
    CommonModule,
    DatePipe,
    FormsModule,
    AsyncPipe,
    NgbHighlight,
    NgbdSortableHeader,
    NgbPaginationModule,
    NgbDropdownModule,
  ],
})
export class TablaRegistrobienComponent {
  searchSubject = new Subject<string>();
  ///variables
  bienSeleccionado: any = null;
 imagenSeleccionada: string | null = null;
  // Inyecciones
  public serviceRegistrobien = inject(RegistroBienService);
  private _mensajeService = inject(MensajeService);

  // Observables expuestos
  bienes$ = this.serviceRegistrobien.registros$;
  total$ = this.serviceRegistrobien.total$;
  loading$ = this.serviceRegistrobien.loading$;

  @ViewChildren(NgbdSortableHeader) headers!: QueryList<NgbdSortableHeader>;

  constructor(private modalService: NgbModal) {}

  ngOnInit() {
    // Escucha cambios de búsqueda con debounce
    this.searchSubject.pipe(debounceTime(300)).subscribe((term) => {
      this.serviceRegistrobien.searchTerm = term;
      this.serviceRegistrobien.page = 1;
      this.buscar();
    });

    this.cargarDatos(); // carga inicial
  }

  onSearchChange(term: string) {
    this.searchSubject.next(term);
  }

  // -------- Métodos cargar datos -------- //
  cambiarPageSize(pageSize: number) {
    this.serviceRegistrobien.pageSize = pageSize;
    this.serviceRegistrobien.page = 1;
    this.cargarDatos();
  }

  onSort({ column, direction }: SortEvent) {
    this.headers.forEach((header) => {
      if (header.sortable !== column) header.direction = '';
    });

    this.serviceRegistrobien.sortColumn = column;
    this.serviceRegistrobien.sortDirection = direction;
    this.buscar();
  }

  trackByBien(index: number, bien: any): number {
    return bien.idBienes;
  }

  buscar() {
    this.serviceRegistrobien
      .getRegistrosPaginados(
        this.serviceRegistrobien.page,
        this.serviceRegistrobien.pageSize,
        this.serviceRegistrobien.searchTerm,
        this.serviceRegistrobien.filtrarStockBajo,
      )
      .subscribe();
  }

  cargarDatos() {
    this.serviceRegistrobien
      .getRegistrosPaginados(
        this.serviceRegistrobien.page,
        this.serviceRegistrobien.pageSize,
        this.serviceRegistrobien.searchTerm,
        this.serviceRegistrobien.filtrarStockBajo,
      )
      .subscribe();
  }

  seleccionarBien(bien: any) {
    if (this.bienSeleccionado?.idBienes === bien.idBienes) {
      this.bienSeleccionado = null;
    } else {
      this.bienSeleccionado = bien;
    }
  }

  agregarStock() {
    if (!this.bienSeleccionado) return;

    const modalRef = this.modalService.open(Modalactualizarbien, {
      size: 'md',
      backdrop: 'static',
    });

    modalRef.componentInstance.bien = this.bienSeleccionado;

    modalRef.result.then(
      (valores) => {
        if (valores && valores.cantidad != null) {
          const diferencia = valores.cantidad;

          this.serviceRegistrobien
            .updateStock(this.bienSeleccionado.idBienes, diferencia)
            .subscribe({
              next: () => {
                this.bienSeleccionado.cantidadTotal += diferencia;
                this.bienSeleccionado.fecha = new Date();
                this._mensajeService.exito('Stock actualizado correctamente');
                // no llamar this.buscar() aquí
              },
              error: () => this._mensajeService.error('No se pudo actualizar el stock'),
            });
        }
      },
      () => this._mensajeService.info('No se realizaron cambios en el stock'),
    );
  }


AsignarBien() {
  if (!this.bienSeleccionado) {
    this._mensajeService.info('Seleccione un bien para asignar');
    return;
  }

  const modalRef = this.modalService.open(AsignacionBien, { size: 'lg', backdrop: 'static' });
  modalRef.componentInstance.bienEncontrado = this.bienSeleccionado;

  modalRef.result.then(
    (asignacion) => {
      if (asignacion) {
        // Actualizamos la tabla localmente
        this.bienSeleccionado.cantidadTotal -= asignacion.cantidadEntregada;
      }
    },
    () => this._mensajeService.info('Asignación cancelada')
  );
}


  // ------------------ EDITAR BIEN ------------------ //
  AbrirEditar(bien: RegistrarBienDto) {
    const modalRef = this.modalService.open(ModalEditar, {
      size: 'md',
      backdrop: 'static',
    });

    modalRef.componentInstance.bien = { ...bien }; // pasar copia

    modalRef.result.then(
      (bienActualizado) => {
        if (bienActualizado) {
          this.bienes$ = this.bienes$.pipe(
            map((lista) =>
              lista.map((b) => (b.idBienes === bienActualizado.idBienes ? bienActualizado : b)),
            ),
          );
          this._mensajeService.exito('Bien actualizado correctamente');
        }
      },
      () => {
        // Cancelado
      },
    );
  }

  // ------------------ ELIMINAR BIEN ------------------ //
  AbrirEliminar(bien: RegistrarBienDto) {
    if (!bien.idBienes) return;

    const modalRef = this.modalService.open(ModalEliminar, {
      size: 'md',
      backdrop: 'static',
    });

    modalRef.componentInstance.bien = bien;

    modalRef.result.then(
      (resultado) => {
        if (resultado === 'eliminado') {
          this.bienes$ = this.bienes$.pipe(
            map((lista) => lista.filter((b) => b.idBienes !== bien.idBienes)),
          );
          this._mensajeService.exito('Bien eliminado correctamente');
        }
      },
      () => {
        // Cancelado
      },
    );
  }

abrirPreview(imagen: string) {
  this.imagenSeleccionada = imagen; // solo guardamos la imagen
}

cerrarPreview() {
  this.imagenSeleccionada = null;
}

}
