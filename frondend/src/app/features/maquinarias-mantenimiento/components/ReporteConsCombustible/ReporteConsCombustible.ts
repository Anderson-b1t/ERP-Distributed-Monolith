import { Component, inject, ViewChild } from '@angular/core';
import { MensajeService } from '../../services/eventos.service';
import { ConCombustibleService } from '../../services/ConCombustible.service';
import { take } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbDateStruct, NgbModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-ReporteConsCombustible',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './ReporteConsCombustible.html',
  styleUrl: './ReporteConsCombustible.css'
})
export class ReporteConsCombustible {

@ViewChild('dpInicio', { static: false }) dpInicio!: any;//A
@ViewChild('dpFin', { static: false }) dpFin!: any;//a

busquedaPor = '';
numPagina = 1;
tamPaginado = 5;
fechaInicio: NgbDateStruct | null = null;
fechaFin: NgbDateStruct | null = null;

////-------Servicios inyectados----////
public _consCombustibleService= inject(ConCombustibleService);
private _mensajeService = inject(MensajeService);

// Observables expuestos
reportesConsCombus$ = this._consCombustibleService.regMaquina$;
total$ = this._consCombustibleService.total$;
loading$ = this._consCombustibleService.loading$;

constructor(){}
   ngOnInit() {   
      this.cargarDatos();
    }

  // -------- Métodos cargar datos -------- //
  cargarDatos() {
  this._consCombustibleService.NumPagina = this.numPagina;
  this._consCombustibleService.TamPaginado = this.tamPaginado;
  this._consCombustibleService.BusquedaPor = this.busquedaPor;
  this._consCombustibleService.fechaInicio=this.fechaInicio;
  this._consCombustibleService.fechaFin=this.fechaFin;

    this._consCombustibleService.getRegistrosPaginadosConCombustible(
      this._consCombustibleService.NumPagina,
      this._consCombustibleService.TamPaginado,
      this._consCombustibleService.BusquedaPor,
      this._consCombustibleService.fechaInicio,
      this._consCombustibleService.fechaFin

    )   .pipe(take(1)) 
      .subscribe();
    }
  
      // Método para buscar
  onSearch(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.busquedaPor = term; // actualizas propiedad local
    this._consCombustibleService.BusquedaPor = term; // sincronizas con el servicio
    this._consCombustibleService.NumPagina = 1;
    this.cargarDatos();
  }

  
  // Método para limpiar búsqueda
  clearSearch() {
    this.busquedaPor = '';
    this._consCombustibleService.BusquedaPor = '';
    this._consCombustibleService.NumPagina = 1;
    this.cargarDatos();
  }

  getNumeroItemSeguro(index: number): number {
  const pagina = this._consCombustibleService.NumPagina || 1;
  const porPagina = this._consCombustibleService.TamPaginado || 5;
  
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
      this._consCombustibleService.fechaInicio = null;
      this._consCombustibleService.fechaFin = null;
      this._consCombustibleService.NumPagina= 1;
      this.cargarDatos();
      return;
    }

    // Si solo uno de los campos está vacío, usamos la fecha que hay
    // o dejamos null para que el backend ignore ese filtro
    this._consCombustibleService.fechaInicio = hayFechaInicio ? this.fechaInicio : null;
    this._consCombustibleService.fechaFin = hayFechaFin ? this.fechaFin : null;

    this._consCombustibleService.NumPagina = 1;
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
      this._consCombustibleService.fechaInicio = null;
      this._consCombustibleService.fechaFin = null;
      this._consCombustibleService.NumPagina= 1;
      this.cargarDatos();
    }
  }

  limpiarFecha() {
  // 🔹 Reinicia las variables locales
  this.fechaInicio = null;
  this.fechaFin = null;

  // 🔹 También reinicia las del servicio, para evitar filtros activos
  this._consCombustibleService.fechaInicio = null;
  this._consCombustibleService.fechaFin = null;

  // 🔹 Reinicia a la primera página
  this._consCombustibleService.NumPagina = 1;
  this.cargarDatos();
}


}
