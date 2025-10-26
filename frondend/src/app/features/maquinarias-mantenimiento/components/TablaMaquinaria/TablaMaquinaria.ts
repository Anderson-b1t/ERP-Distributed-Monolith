import { Component, inject, QueryList, ViewChildren } from '@angular/core';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { debounceTime, Subject, take } from 'rxjs';
import { ServicioMaquinaria } from '../../services/Maquinaria.service';
import { MensajeService } from '../../services/eventos.service';
import { NgbdSortableHeader, SortEvent } from './sortable.directive';
import { ModalRegistroMaquinaria } from '../ModalsAccion/modal-registro-maquinaria/modal-registro-maquinaria';
import { ModalAsignacionComb } from '../ModalsAccion/modal-asignacion-comb/modal-asignacion-comb';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '@/src/environments/environment';
import { MaquinariaDto } from '../../Dto/MaquinariaDto';
import { ModalRegistroMantenimiento } from '../ModalsAccion/modal-registro-mantenimiento/modal-registro-mantenimiento';
import { ModalEditarMaquina } from '../ModalsAccion/modal-editar-maquinaria/modal-editar-maquinaria';
import { ModalRegEdiMaquinaria } from '../ModalsAccion/modal-reg-edi-maquinaria/ModalRegEdiMaquinaria';
import { ModalAsignarMaquina } from '../ModalsAccion/modal-asignar-maquinaria/modal-asignar-maquinaria';



@Component({
  selector: 'app-TablaMaquinaria',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaMaquinaria.html',
  styleUrl: './TablaMaquinaria.css'
})
export class TablaMaquinaria {

//varaibles
private endpoint: string = environment.apiURL;
bienSeleccionado: any = null; 
imagenSeleccionada: string | null = null;
private readonly DEFAULT_IMG = `${this.endpoint}/uploadsBien/ImagenBien/c46cd71a-4ade-43bd-b1c1-6b01fab928a6.png`;

busquedaPor = '';
numPagina = 1;
tamPaginado = 5;

////-------Servicios inyectados----////
public _servicioMaquinaria= inject(ServicioMaquinaria);
private _mensajeService = inject(MensajeService);

// Observables expuestos
maquinarias$ = this._servicioMaquinaria.regMaquina$;
total$ = this._servicioMaquinaria.total$;
loading$ = this._servicioMaquinaria.loading$;

  @ViewChildren(NgbdSortableHeader) headers!: QueryList<NgbdSortableHeader>;

  constructor(private modalService: NgbModal) { }

   ngOnInit() {   
      this.cargarDatos();
    }

  // -------- Métodos cargar datos -------- //
  cargarDatos() {

// ✅ sincronizas el estado del componente con el servicio
  this._servicioMaquinaria.NumPagina = this.numPagina;
  this._servicioMaquinaria.TamPaginado = this.tamPaginado;
  this._servicioMaquinaria.BusquedaPor = this.busquedaPor;

    this._servicioMaquinaria.getRegistrosPaginadosMaquina(
      this._servicioMaquinaria.NumPagina,
      this._servicioMaquinaria.TamPaginado,
      this._servicioMaquinaria.BusquedaPor

    )   .pipe(take(1)) // Asegurar que se complete la suscripción
      .subscribe();//realizamo la suscripcion y desglozamos el observable mediante el pipe
    }
    
  // -------- Métodos para realizar ordenamiento-------- //

  // onSort({ column, direction }: SortEvent) {
  //   this.headers.forEach((header) => {
  //     if (header.sortable !== column) header.direction = '';
  //   });

  //   // this._servicioMaquinaria.sortColumn = column;
  //   // this._servicioMaquinaria.sortDirection = direction;
  //   this.buscar();
  //   }


  // Método para buscar
  onSearch(event: Event) {
    const term = (event.target as HTMLInputElement).value;
    this.busquedaPor = term; // actualizas propiedad local
    this._servicioMaquinaria.BusquedaPor = term; // sincronizas con el servicio
    this._servicioMaquinaria.NumPagina = 1;
    this.cargarDatos();
  }

  
  // Método para limpiar búsqueda
  clearSearch() {
    this.busquedaPor = '';
    this._servicioMaquinaria.BusquedaPor = '';
    this._servicioMaquinaria.NumPagina = 1;
    this.cargarDatos();
  }

  // Método para recargar datos
  recargarDatos() {
    this.cargarDatos();
  }

  // seleccionarBien(bien: any) {
  //   if (this.bienSeleccionado?.idBienes === bien.idBienes) {
  //     this.bienSeleccionado = null; //si son lo mismo deseleciona
  //   } else {
  //     this.bienSeleccionado = bien;
  //   }
  // }

AsignarCombustible(maquina: MaquinariaDto) {
  const modalRef = this.modalService.open(ModalAsignacionComb, {
    size: 'md',
    backdrop: 'static',
  });

  // Pasamos la máquina al modal
  modalRef.componentInstance.maquina = maquina ?? null;

  modalRef.result.then(
    (result) => {
      if (result === 'guardar') {
        this.cargarDatos(); // Refresca la tabla principal solo si guardó
      }
    },
    () => {} // Cancelado → no hacer nada
  );
}


  RegistrarNuvaMaquina(){
      const modalRef = this.modalService.open(ModalRegistroMaquinaria, {
        size: 'lg',
        backdrop: 'static',
      });
  
      modalRef.result.then(
        (resultado) => {
          if (resultado) this.cargarDatos();
        },
        () => {}
      );
      
  }

  abrirPreview(imagen: string) {
    this.imagenSeleccionada = imagen;
  }

  cerrarPreview() {
    this.imagenSeleccionada = null;
  }


DarDeBaja(id_repuesto?:number){


}
getImagenUrl(path: string | null | undefined): string {
  return (!path || path.trim() === '') ? this.DEFAULT_IMG : `https://localhost:7264${path}`;
}

onImageError(event: Event) {
  (event.target as HTMLImageElement).src = this.DEFAULT_IMG;
}


getNumeroItemSeguro(index: number): number {
  const pagina = this._servicioMaquinaria.NumPagina || 1;
  const porPagina = this._servicioMaquinaria.TamPaginado || 5;
  
  return ((pagina - 1) * porPagina) + index + 1;
}
RealizarMantenimiento(maquina: MaquinariaDto) {
  const modalRef = this.modalService.open(ModalRegistroMantenimiento, {
    size: 'md',
    backdrop: 'static',
  });

  // Pasamos la máquina al modal
  modalRef.componentInstance.maquina = maquina ?? null;

  modalRef.result.then(
    (result) => {
      if (result === 'guardar') {
        this.cargarDatos(); // Refresca la tabla principal solo si guardó
      }
    },
    () => {} // Cancelado → no hacer nada
  );}


  EditarMaquinaria(id:number) {
  const modalRef = this.modalService.open(ModalEditarMaquina, {
    size: 'md',
    backdrop: 'static',
  });

  modalRef.componentInstance.id = id ?? null;

  modalRef.result.then(
    (result) => {
      if (result === 'guardar') {
        this.cargarDatos(); // Refresca la tabla principal solo si guardó
      }
    },
    () => {} // Cancelado → no hacer nada
  );
}


abrirModalMaquinaria(id?: number) {
  const modalRef = this.modalService.open(ModalRegEdiMaquinaria, {
    size: 'lg',
    backdrop: 'static',
  });

  // Si tiene id → editar; si no → registrar
  modalRef.componentInstance.id = id ?? null;

  modalRef.result.then(
    (resultado) => {
      if (resultado === 'guardar') {
        this.cargarDatos(); // 🔁 Refresca tabla
      }
    },
    () => {} // Si cancela, no hace nada
  );
}

registroAsignacionMaquina(maquina: MaquinariaDto) {
  const modalRef = this.modalService.open(ModalAsignarMaquina, {
    size: 'lg',
    backdrop: 'static',
  });

  // Si tiene id → editar; si no → registrar
  modalRef.componentInstance.maquina = maquina?? null;

  modalRef.result.then(
    (resultado) => {
      if (resultado === 'guardar') {
        this.cargarDatos(); // 🔁 Refresca tabla
      }
    },
    () => {} // Si cancela, no hace nada
  );
}


}