
import { AsyncPipe, SlicePipe } from '@angular/common';
import { Component, inject, QueryList, ViewChildren } from '@angular/core';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';

import { FormsModule } from '@angular/forms';
import { debounceTime, Subject } from 'rxjs';
import { ServicioMaquinaria } from '../../services/Maquinaria.service';
import { MensajeService } from '../../services/eventos.service';
import { NgbdSortableHeader, SortEvent } from './sortable.directive';


@Component({
  selector: 'app-TablaMaquinaria',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaMaquinaria.html',
  styleUrl: './TablaMaquinaria.css'
})
export class TablaMaquinaria {

  //varaibles
  filtrarStockBajo: boolean = false;
  bienSeleccionado: any = null; 
  searchSubject = new Subject<string>();

  ///-------servicios de injectados----////
public _servicioMaquinaria= inject(ServicioMaquinaria);
private _mensajeService = inject(MensajeService);

  // Observables expuestos
  maquinarias$ = this._servicioMaquinaria.regMaquina$;
  total$ = this._servicioMaquinaria.total$;
  loading$ = this._servicioMaquinaria.loading$;

  @ViewChildren(NgbdSortableHeader) headers!: QueryList<NgbdSortableHeader>;

  constructor(private modalService: NgbModal) { }

  ngOnInit() {
        // Escucha cambios de búsqueda con debounce
        this.searchSubject.pipe(debounceTime(300)).subscribe((term) => {
          this._servicioMaquinaria.BusquedaPor = term;
          this._servicioMaquinaria.NumPagina = 1;
          this.buscar();
        });
    
      this.cargarDatos();
    }

  // // se defien el tamaño dela pagina y se actualiza
  // cambiarTamañoPagina(tamPag: number) {
  //   this._servicioMaquinaria.TamPaginado = tamPag;
  //   this._servicioMaquinaria.NumPagina = 1;
  //   this.cargarDatos();
  // }



  // -------- Métodos cargar datos -------- //
  cargarDatos() {
    this._servicioMaquinaria.
    getRegistrosPaginadosMaquina(
      this._servicioMaquinaria.NumPagina,
      this._servicioMaquinaria.TamPaginado,
      this._servicioMaquinaria.BusquedaPor,
      this._servicioMaquinaria.filtrarStockBajo
    ).subscribe();
    }
   // -------- Métodos para realizar ordenamiento-------- //

  onSort({ column, direction }: SortEvent) {
    this.headers.forEach((header) => {
      if (header.sortable !== column) header.direction = '';
    });

    // this._servicioMaquinaria.sortColumn = column;
    // this._servicioMaquinaria.sortDirection = direction;
    this.buscar();
    }

  buscar() {
    this._servicioMaquinaria.getRegistrosPaginadosMaquina(
    this._servicioMaquinaria.NumPagina,
    this._servicioMaquinaria.TamPaginado,
    this._servicioMaquinaria.BusquedaPor,
    this._servicioMaquinaria.filtrarStockBajo
  ).subscribe();
  }


  seleccionarBien(bien: any) {
    if (this.bienSeleccionado?.idBienes === bien.idBienes) {
      this.bienSeleccionado = null; //si son lo mismo deseleciona
    } else {
      this.bienSeleccionado = bien;
    }
  }

  AsignarCombustible(){
        // const modalRef = this.modalService.open(ModalEditar, {
        //   size: 'md',
        //   backdrop: 'static',
        // });
    
        // modalRef.componentInstance.bien = { ...bien }; // pasar copia
    
        // modalRef.result.then(
        //   (bienActualizado) => {
        //     if (bienActualizado) {
        //       this.bienes$ = this.bienes$.pipe(
        //         map((lista) =>
        //           lista.map((b) => (b.idBienes === bienActualizado.idBienes ? bienActualizado : b)),
        //         ),
        //       );
        //       this._mensajeService.exito('Bien actualizado correctamente');
        //     }
        //   },
        //   () => {
        //     // Cancelado
        //   },

  }

  AsiganrRepuesto(){
    
  }

}