import { environment } from '@/src/environments/environment';
import { Component, inject } from '@angular/core';
import { MensajeService } from '../../services/eventos.service';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { take } from 'rxjs';
import { MantenimientoService } from '../../services/mantenimiento.service';

@Component({
  selector: 'app-TablaMantenimiento',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaMantenimiento.html',
  styleUrl: './TablaMantenimiento.css'
})
export class TablaMantenimiento {


//varaibles
private endpoint: string = environment.apiURL;
bienSeleccionado: any = null; 

busquedaPor = '';
numPagina = 1;
tamPaginado = 5;
fechaInicio="";
fechaFin="";


////-------Servicios inyectados----////
private _servicioMantenimiento= inject(MantenimientoService);
private _servicioMensaje = inject(MensajeService);

// Observables expuestos
mantenimientos$ = this._servicioMantenimiento.mantenimientos$;
total$ = this._servicioMantenimiento.total$;
loading$ = this._servicioMantenimiento.loading$;

constructor(private modalService: NgbModal) { 
}

ngOnInit() {

this.cargarDatos();
}

// -------- Métodos cargar datos -------- //
cargarDatos() {

  // ✅ sincronizas el estado del componente con el servicio
  this._servicioMantenimiento.NumPagina = this.numPagina;
  this._servicioMantenimiento.TamPaginado = this.tamPaginado;
  this._servicioMantenimiento.BusquedaPor = this.busquedaPor;
  this._servicioMantenimiento.fechaInicio=this.fechaInicio;
  this._servicioMantenimiento.fechaFin=this.fechaFin;

  this._servicioMantenimiento.getRegistrosPaginadosMantenimiento(
    this._servicioMantenimiento.NumPagina,
    this._servicioMantenimiento.TamPaginado,
    this._servicioMantenimiento.BusquedaPor,
    this._servicioMantenimiento.fechaInicio,
    this._servicioMantenimiento.fechaFin

  ).pipe(take(1)) // Asegurar que se complete la suscripción
    .subscribe();//realizamo la suscripcion y desglozamos el observable mediante el pipe(ose que compila la solicitud recien)
  }

  // Método para buscar
  onSearch(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.busquedaPor = term; // actualizas propiedad local
    this._servicioMantenimiento.BusquedaPor = term; // sincronizas con el servicio
    this._servicioMantenimiento.NumPagina = 1;
    this.cargarDatos();
  }

  // Método para limpiar búsqueda
  clearSearch() {
    this.busquedaPor = '';
    this._servicioMantenimiento.BusquedaPor = '';
    this._servicioMantenimiento.NumPagina = 1;
    this.cargarDatos();
  }


getNumeroItemSeguro(index: number): number {
const pagina = this._servicioMantenimiento.NumPagina || 1;
const porPagina = this._servicioMantenimiento.TamPaginado || 5;

return ((pagina - 1) * porPagina) + index + 1;
}

formatDDMMYYYY(fecha: string | Date): string {
  const date = new Date(fecha); // convertir string a Date
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yyyy = date.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

}

