import { MaquinaDto } from 'src/app/features/maquinarias-mantenimiento/Dto/MaquinaDto';
import { MensajeService } from '../../services/eventos.service';
import { ServicioMaquinaria } from '../../services/Maquinaria.service';
import { AsyncPipe, SlicePipe } from '@angular/common';
import { Component, inject, QueryList, ViewChildren } from '@angular/core';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { NgbdSortableHeader,SortEvent } from '../../components/Tabla/sortable.directive';
import { FormsModule } from '@angular/forms';


@Component({
  selector: 'app-TablaMaquinaria',
  imports: [AsyncPipe, SlicePipe, NgbModule, FormsModule],
  templateUrl: './TablaMaquinaria.html',
  styleUrl: './TablaMaquinaria.css'
})
export class TablaMaquinaria {

  //varaibles
  filtrarStockBajo: boolean = false;
  bienSeleccionado: any = null; 

  ///-------servicios de injectados----////
public _servicioMaquinaria= inject(ServicioMaquinaria);
private _mensajeService = inject(MensajeService);

  // Observables expuestos
  maquinarias$ = this._servicioMaquinaria.regMaquina$;
  total$ = this._servicioMaquinaria.total$;
  loading$ = this._servicioMaquinaria.loading$;

  @ViewChildren(NgbdSortableHeader) headers!: QueryList<NgbdSortableHeader>;

  constructor(private modalService: NgbModal) {}

  ngOnInit() {
      this.cargarDatos();
    }
  // se defien el tamaño dela pagina y se actualiza
  cambiarTamañoPagina(tamPag: number) {
    this._servicioMaquinaria.TamPaginado = tamPag;
    this._servicioMaquinaria.NumPagina = 1;
    this.cargarDatos();
  }



  // -------- Métodos cargar datos -------- //
  cargarDatos() {
    this._servicioMaquinaria.getRegistrosPaginadosMaquina(
      this._servicioMaquinaria.NumPagina,
      this._servicioMaquinaria.TamPaginado,
      this._servicioMaquinaria.BusquedaPor,
      this.filtrarStockBajo
    ).subscribe();
    }
   // -------- Métodos para realizar ordenamiento-------- //

  onSort({ column, direction }: SortEvent) {
    this.headers.forEach((header) => {
      if (header.sortable !== column) header.direction = '';
    });

    this._servicioMaquinaria.sortColumn = column;
    this._servicioMaquinaria.sortDirection = direction;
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
      this.bienSeleccionado = null;
    } else {
      this.bienSeleccionado = bien;
    }
  }

  AsignarEmpleado(){

  }
  AsiganrRepuesto(){
    
  }

}
