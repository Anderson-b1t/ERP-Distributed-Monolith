import { environment } from '@/src/environments/environment';
import { Component, inject, ViewChild } from '@angular/core';
import { MensajeService } from '../../services/eventos.service';
import { NgbDateStruct, NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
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
  @ViewChild('dpInicio', { static: false }) dpInicio!: any;
  @ViewChild('dpFin', { static: false }) dpFin!: any;



private endpoint: string = environment.apiURL;
bienSeleccionado: any = null; 

busquedaPor = '';
numPagina = 1;
tamPaginado = 5;
fechaInicio: NgbDateStruct | null = null;//a
fechaFin: NgbDateStruct | null = null;//a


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



  // Método para actualizar las fechas seleccionadas
  onDateRangeChange() {
    console.log('Fecha inicio:', this.fechaInicio, 'Fecha fin:', this.fechaFin);

    // Detectamos si al menos un input tiene fecha
    const hayFechaInicio = !!this.fechaInicio;
    const hayFechaFin = !!this.fechaFin;

    if (!hayFechaInicio && !hayFechaFin) {
      // Ambos vacíos → recargamos todos los registros
      console.log('Ambas fechas borradas → recargando tabla completa');
      this._servicioMantenimiento.fechaInicio = null;
      this._servicioMantenimiento.fechaFin = null;
      this._servicioMantenimiento.NumPagina= 1;
      this.cargarDatos();
      return;
    }

    // Si solo uno de los campos está vacío, usamos la fecha que hay
    // o dejamos null para que el backend ignore ese filtro
    this._servicioMantenimiento.fechaInicio = hayFechaInicio ? this.fechaInicio : null;
    this._servicioMantenimiento.fechaFin = hayFechaFin ? this.fechaFin : null;

    this._servicioMantenimiento.NumPagina = 1;
    this.cargarDatos();
  }

    // En tu componente
  formatDate(date: NgbDateStruct | Date | string | null): string {
    if (!date) return '';

    // Si es string, convertir a Date
    if (typeof date === 'string') {
      date = new Date(date);
    }

    // Si es NgbDateStruct
    if ('day' in date && 'month' in date && 'year' in date) {
      const day = String(date.day).padStart(2, '0');
      const month = String(date.month).padStart(2, '0');
      return `${day}/${month}/${date.year}`;
    }

    // Si es Date
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }



    onInputClear() {
    // Si ambos campos están vacíos, recarga la tabla completa
    if (!this.fechaInicio && !this.fechaFin) {
      this._servicioMantenimiento.fechaInicio = null;
      this._servicioMantenimiento.fechaFin = null;
      this._servicioMantenimiento.NumPagina= 1;
      this.cargarDatos();
    }
  }

  limpiarFecha() {
  // 🔹 Reinicia las variables locales
  this.fechaInicio = null;
  this.fechaFin = null;

  // 🔹 También reinicia las del servicio, para evitar filtros activos
  this._servicioMantenimiento.fechaInicio = null;
  this._servicioMantenimiento.fechaFin = null;

  // 🔹 Reinicia a la primera página
  this._servicioMantenimiento.NumPagina = 1;
  this.cargarDatos();
}

}

