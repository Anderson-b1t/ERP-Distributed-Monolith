import { Component, inject } from '@angular/core';
import { RepuestoInsumoService } from '../../services/RepuestoInsumo.service';
import { MensajeService } from '../../services/eventos.service';
import { take } from 'rxjs';
import { environment } from '@/src/environments/environment';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-TablaRepuestoInsumo',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaRepuestoInsumo.html',
  styleUrl: './TablaRepuestoInsumo.css'
})
export class TablaRepuestoInsumo {


//varaibles
private endpoint: string = environment.apiURL;
imagenSeleccionada: string | null = null;
bienSeleccionado: any = null; 
private readonly DEFAULT_IMG = `${this.endpoint}/uploadsBien/ImagenBien/c46cd71a-4ade-43bd-b1c1-6b01fab928a6.png`;

busquedaPor = '';
numPagina = 1;
tamPaginado = 5;


////-------Servicios inyectados----////
private _servicioRepuestoInsumo= inject(RepuestoInsumoService);
private _servicioMensaje = inject(MensajeService);

// Observables expuestos
repuestoInsumo$ = this._servicioRepuestoInsumo.listPagRepuestoInsumo$;
total$ = this._servicioRepuestoInsumo.total$;
loading$ = this._servicioRepuestoInsumo.loading$;

constructor(private modalService: NgbModal) { 


}

ngOnInit() {
// Inicializas valores desde el servicio
// this.busquedaPor = this._servicioRepuestoInsumo.BusquedaPor;
// this.numPagina = this._servicioRepuestoInsumo.NumPagina;
// this.tamPaginado = this._servicioRepuestoInsumo.TamPaginado;

this.cargarDatos();
}

// -------- Métodos cargar datos -------- //
cargarDatos() {

  // ✅ sincronizas el estado del componente con el servicio
  this._servicioRepuestoInsumo.NumPagina = this.numPagina;
  this._servicioRepuestoInsumo.TamPaginado = this.tamPaginado;
  this._servicioRepuestoInsumo.BusquedaPor = this.busquedaPor;

  this._servicioRepuestoInsumo.getRegistrosPaginadosRepuestoInsumo(
    this._servicioRepuestoInsumo.NumPagina,
    this._servicioRepuestoInsumo.TamPaginado,
    this._servicioRepuestoInsumo.BusquedaPor

  )   .pipe(take(1)) // Asegurar que se complete la suscripción
    .subscribe();//realizamo la suscripcion y desglozamos el observable mediante el pipe(ose que compila la solicitud recien)
  }

  // Método para buscar
  onSearch(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.busquedaPor = term; // actualizas propiedad local
    this._servicioRepuestoInsumo.BusquedaPor = term; // sincronizas con el servicio
    this._servicioRepuestoInsumo.NumPagina = 1;
    this.cargarDatos();
  }

  // Método para limpiar búsqueda
  clearSearch() {
    this.busquedaPor = '';
    this._servicioRepuestoInsumo.BusquedaPor = '';
    this._servicioRepuestoInsumo.NumPagina = 1;
    this.cargarDatos();
  }


getNumeroItemSeguro(index: number): number {
const pagina = this._servicioRepuestoInsumo.NumPagina || 1;
const porPagina = this._servicioRepuestoInsumo.TamPaginado || 5;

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

RegistrarRepuestoInsumo(){

}
}
