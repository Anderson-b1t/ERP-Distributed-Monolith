import { Component, inject } from '@angular/core';
import { MensajeService } from '../../services/eventos.service';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CombustibleService } from '../../services/Combustible.service';
import { Subject, take } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '@/src/environments/environment';

@Component({
  selector: 'app-TablaCombustible',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaCombustible.html',
  styleUrl: './TablaCombustible.css'
})
export class TablaCombustible {

//varaibles
private endpoint: string = environment.apiURL;
imagenSeleccionada: string | null = null;
bienSeleccionado: any = null; 
private readonly DEFAULT_IMG = `${this.endpoint}/uploadsBien/ImagenBien/c46cd71a-4ade-43bd-b1c1-6b01fab928a6.png`;

busquedaPor = '';
numPagina = 1;
tamPaginado = 5;

////-------Servicios inyectados----////
public _servicioCombustible= inject(CombustibleService);
private _servicioMensaje = inject(MensajeService);

// Observables expuestos
combustibles$ = this._servicioCombustible.listPagCombustible$;
total$ = this._servicioCombustible.total$;
loading$ = this._servicioCombustible.loading$;

constructor(private modalService: NgbModal) { }

ngOnInit() {
// Inicializas valores desde el servicio
// this.busquedaPor = this._servicioCombustible.BusquedaPor;
// this.numPagina = this._servicioCombustible.NumPagina;
// this.tamPaginado = this._servicioCombustible.TamPaginado;

  this.cargarDatos();
}

// -------- Métodos cargar datos -------- //
cargarDatos() {
  // ✅ sincronizas el estado del componente con el servicio
  this._servicioCombustible.NumPagina = this.numPagina;
  this._servicioCombustible.TamPaginado = this.tamPaginado;
  this._servicioCombustible.BusquedaPor = this.busquedaPor;
  this._servicioCombustible.getRegistrosPaginadosCombustible(
    this._servicioCombustible.NumPagina,
    this._servicioCombustible.TamPaginado,
    this._servicioCombustible.BusquedaPor

  )   .pipe(take(1)) // Asegurar que se complete la suscripción
    .subscribe();
  }

  // Método para buscar
  onSearch(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.busquedaPor = term; // actualizas propiedad local
    this._servicioCombustible.BusquedaPor = term; // sincronizas con el servicio
    this._servicioCombustible.NumPagina = 1;
    this.cargarDatos();
  }

  // Método para limpiar búsqueda
  clearSearch() {
    this.busquedaPor = '';
    this._servicioCombustible.BusquedaPor = '';
    this._servicioCombustible.NumPagina = 1;
    this.cargarDatos();
  }


getNumeroItemSeguro(index: number): number {
const pagina = this._servicioCombustible.NumPagina || 1;
const porPagina = this._servicioCombustible.TamPaginado || 5;

return ((pagina - 1) * porPagina) + index + 1;
}

getImagenUrl(path: string | null | undefined): string {
  return (!path || path.trim() === '') ? this.DEFAULT_IMG : `https://localhost:7264${path}`;
}

onImageError(event: Event) {
  (event.target as HTMLImageElement).src = this.DEFAULT_IMG;
}
abrirPreview(imagen: string) {
  this.imagenSeleccionada = imagen;
}

cerrarPreview() {
  this.imagenSeleccionada = null;
}

RegistrarCombustible(){}
}
