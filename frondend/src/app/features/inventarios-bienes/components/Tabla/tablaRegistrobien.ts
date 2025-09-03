import { Component, ElementRef, QueryList, ViewChild, ViewChildren, inject,AfterViewInit } from '@angular/core';
import { CommonModule, AsyncPipe, DatePipe, JsonPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  NgbDatepickerModule,
  NgbDateStruct,
  NgbDropdownModule,
  NgbHighlight,
  NgbModal,
  NgbPaginationModule,
} from '@ng-bootstrap/ng-bootstrap';
import { Observable, Subject, debounceTime } from 'rxjs';
import { MensajeService } from '../../services/eventos.service';
import { RecepcionBienesService } from '../../services/RecepcionBienes.service';
import { NgbdSortableHeader, SortEvent } from './sortable.directive';
import { Modalactualizarbien } from '../../pages/AreaBienes/almacen/modalactualizarbien/modalactualizarbien';
import { AsignacionBien } from '../../pages/AreaBienes/asignacionBienes/ModalAsignacionSedePrincipal/asignacion-bien';
import { ModalEditar, ModalEliminar } from '../../pages/AreaBienes/acciones/acciones';
import { RecepcionBinesDto } from '../../Dto/RecepcionBinesDto';
import { StockService } from '../../services/stock.service';
import { StockDto } from '../../Dto/StockDto';
import flatpickr from 'flatpickr';


import { Spanish } from 'flatpickr/dist/l10n/es.js'; // Importa las configuraciones de español


@Component({
  selector: 'app-tabla-recepcion-bienes',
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
    NgbDatepickerModule,
    
  ],
})
export class TablaRegistrobienComponent {

  model: NgbDateStruct; // Para el valor del calendario
  date: any; // Para almacenar la fecha seleccionada o la navegada



  searchSubject = new Subject<string>();

  bienSeleccionado: RecepcionBinesDto | null = null;
  obteenrId: StockDto | null = null;
  imagenSeleccionada: string | null = null;

  bienesPaginaActual: any[] = [];

  // Inyecciones
  public serviceRecepcion = inject(RecepcionBienesService);
  private _mensajeService = inject(MensajeService);
  private modalService = inject(NgbModal);
  private _StockServicio = inject(StockService);

  // Observables
  bienes$ = this.serviceRecepcion.registros$;
  total$ = this.serviceRecepcion.total$;
  loading$ = this.serviceRecepcion.loading$;


  @ViewChildren(NgbdSortableHeader) headers!: QueryList<NgbdSortableHeader>;
@ViewChild('datepicker', { static: false }) datepicker?: ElementRef;


constructor() {
    this.model = { year: 2023, month: 9, day: 3 }; // valor por defecto
  }


  ngOnInit() {
    this.searchSubject.pipe(debounceTime(300)).subscribe((term) => {
      this.serviceRecepcion.page = 1;
      this.serviceRecepcion.searchTerm = term;
      this.cargarDatos();
      
    });
     this.bienes$.subscribe((bienes) => {
    console.log('Datos de bienes:', bienes);  // Verifica la estructura completa de los bienes

    
  });


    this.cargarDatos();
  }

  onSearchChange(term: string) {
    this.searchSubject.next(term);
  }

 

  cambiarPageSize(pageSize: number) {
    this.serviceRecepcion.pageSize = pageSize;
    this.serviceRecepcion.page = 1;
    this.cargarDatos();
  }

  onSort({ column, direction }: SortEvent) {
    this.headers.forEach((header) => {
      if (header.sortable !== column) header.direction = '';
    });
    this.serviceRecepcion.sortColumn = column;
    this.serviceRecepcion.sortDirection = direction;
    this.cargarDatos();
  }

  trackByBien(index: number, bien: RecepcionBinesDto) {
    return bien.id_Bienes;
  }


   cargarDatos() {
    this.serviceRecepcion.getRegistrosPaginados().subscribe();
    
  }

  ////aca seleciono

  seleccionarBien(bien: RecepcionBinesDto) {
    this.bienSeleccionado = this.bienSeleccionado?.id_Bienes === bien.id_Bienes ? null : bien;

    console.log('el ide del bien selecionado es:' + bien.id_Bienes);
  }

  agregarStock() {
    if (!this.bienSeleccionado) return;

    const modalRef = this.modalService.open(Modalactualizarbien, {
      size: 'md',
      backdrop: 'static',
    });
    modalRef.componentInstance.bien = this.bienSeleccionado;

    modalRef.result.then(
      (valores: { cantidad: number }) => {
        if (valores && valores.cantidad != null) {
          const diferencia = valores.cantidad;
          this._StockServicio.updateStock(this.bienSeleccionado!.id_Bienes, diferencia).subscribe({
            next: (actualizado) => {
              this.bienSeleccionado!.cantidadTotal = actualizado.cantidad ?? 0;
              this._mensajeService.exito('Stock actualizado correctamente');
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
          this.bienSeleccionado!.cantidadTotal =
            (this.bienSeleccionado!.cantidadTotal ?? 0) - asignacion.cantidadEntregada;
        }
      },
      () => this._mensajeService.info('Asignación cancelada'),
    );
  }


  AbrirEditar(bien: RecepcionBinesDto) {
  const modalRef = this.modalService.open(ModalEditar, { size: 'md', backdrop: 'static' });
  modalRef.componentInstance.bien = { ...bien };

  modalRef.result.then((bienActualizado) => {
    if (bienActualizado) this.cargarDatos();
  });
}

AbrirEliminar(bien: RecepcionBinesDto) {
  const modalRef = this.modalService.open(ModalEliminar, { size: 'md', backdrop: 'static' });
  modalRef.componentInstance.bien = bien;

  modalRef.result.then((resultado) => {
    if (resultado === 'eliminado') this.cargarDatos();
  });
}

  abrirPreview(imagen: string) {
    this.imagenSeleccionada = imagen;
  }

  cerrarPreview() {
    this.imagenSeleccionada = null;
  }

  

}






 



  
  


 

