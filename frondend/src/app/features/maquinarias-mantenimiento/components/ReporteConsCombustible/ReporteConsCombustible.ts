import { Component, inject } from '@angular/core';
import { MensajeService } from '../../services/eventos.service';
import { ConCombustibleService } from '../../services/ConCombustible.service';
import { take } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-ReporteConsCombustible',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './ReporteConsCombustible.html',
  styleUrl: './ReporteConsCombustible.css'
})
export class ReporteConsCombustible {

busquedaPor = '';
numPagina = 1;
tamPaginado = 5;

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

    this._consCombustibleService.getRegistrosPaginadosConCombustible(
      this._consCombustibleService.NumPagina,
      this._consCombustibleService.TamPaginado,
      this._consCombustibleService.BusquedaPor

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

}
