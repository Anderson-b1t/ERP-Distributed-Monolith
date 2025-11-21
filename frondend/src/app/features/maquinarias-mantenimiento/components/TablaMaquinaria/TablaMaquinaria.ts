import { Component, inject, QueryList, ViewChild, ViewChildren } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { take } from 'rxjs';

import { ServicioMaquinaria } from '../../services/Maquinaria.service';
import { MensajeService } from '../../services/eventos.service';
import { environment } from '@/src/environments/environment';
import { MaquinariaDto } from '../../Dto/MaquinariaDto';

// Modales
import { ModalAsignacionComb } from '../ModalsAccion/modal-asignacion-comb/modal-asignacion-comb';
import { ModalRegistroMantenimiento } from '../ModalsAccion/modal-registro-mantenimiento/modal-registro-mantenimiento';
import { ModalRegEdiMaquinaria } from '../ModalsAccion/modal-reg-edi-maquinaria/ModalRegEdiMaquinaria';
import { ModalAsignarMaquina } from '../ModalsAccion/modal-asignar-maquinaria/modal-asignar-maquinaria';



@Component({
  selector: 'app-TablaMaquinaria',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaMaquinaria.html',
  styleUrl: './TablaMaquinaria.css'
})
export class TablaMaquinaria {
  @ViewChild('modalConfirmacion') modalConfirmacion: any;
  // 🔧 Configuración general
  private readonly raiz_img=environment.Raiz_img;
  private readonly DEFAULT_IMG = environment.DEFAULT_IMG;


  // 🔢 Control de datos y paginación
  busquedaPor = '';
  numPagina = 1;
  tamPaginado = 5;

  // 🧩 Estado del componente
  imagenSeleccionada: string | null = null;

  // 🧠 Servicios inyectados
  public _servicioMaquinaria= inject(ServicioMaquinaria);
  private _mensajeService = inject(MensajeService);

  // 🔄 Observables
  maquinarias$ = this._servicioMaquinaria.regMaquina$;
  total$ = this._servicioMaquinaria.total$;
  loading$ = this._servicioMaquinaria.loading$;

 
  constructor(private modalService: NgbModal) { }

  ngOnInit() {   
      this.cargarDatos();
    }

  // ==========================================================
  // 🔍 CARGA Y BÚSQUEDA DE DATOS
  // ==========================================================

  cargarDatos(): void {
    // sincroniza parámetros en el servicio (opcional pero útil si otras partes leen esos campos)
    this._servicioMaquinaria.NumPagina = this.numPagina;
    this._servicioMaquinaria.TamPaginado = this.tamPaginado;
    this._servicioMaquinaria.BusquedaPor = this.busquedaPor;

    // Llamada al servicio — el servicio actualiza sus BehaviorSubjects que usa el template (async pipe)
    this._servicioMaquinaria
      .getRegistrosPaginadosMaquina(this.numPagina, this.tamPaginado, this.busquedaPor)
      .pipe(take(1))
      .subscribe({
        next: () => {
          // Nada que asignar aquí: el servicio ya actualiza ListPagMaquina y total$
          // Pero dejamos la suscripción para capturar errores si los hay.
        },
        error: (err) => {
          console.error('Error al cargar maquinarias:', err);
        }
      });
  }

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value?.trim() ?? '';
    if (term === this.busquedaPor) return; // evita recargas innecesarias
    this.busquedaPor = term;
    this.numPagina = 1;                      // ir a la página 1 al buscar
    this._servicioMaquinaria.NumPagina = 1;
    this.cargarDatos();
  }

  clearSearch(): void {
    if (!this.busquedaPor) return;
    this.busquedaPor = '';
    this.numPagina = 1;
    this._servicioMaquinaria.BusquedaPor = '';
    this._servicioMaquinaria.NumPagina = 1;
    this.cargarDatos();
  }

  onPageSizeChange(): void {
    this.numPagina = 1;
    this._servicioMaquinaria.TamPaginado = this.tamPaginado;
    this._servicioMaquinaria.NumPagina = 1;
    this.cargarDatos();
  }

  // Método para recargar datos
  recargarDatos() {
    this.cargarDatos();
  }
    
    // ==========================================================
    // 🧰 ACCIONES PRINCIPALES
    // ==========================================================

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

  DarDeBaja(id_repuesto: number) {

    const modalRef = this.modalService.open(this.modalConfirmacion, {
      backdrop: 'static',
      centered: true
    });

    modalRef.result.then(
      (resultado) => {
        if (resultado === 'confirmado') {
          this._servicioMaquinaria
            .deleteMaquinariaById(id_repuesto)
            .pipe(take(1))
            .subscribe(() => {
              this.cargarDatos();
              this._mensajeService.exito("Se dio de baja correctamente");
            });
        }
      },
      () => {} // cancelado → no hacer nada
    );
  }

  // ==========================================================
  // 🖼️ IMÁGENES
  // ==========================================================


  abrirPreview(imagen: string) {
    this.imagenSeleccionada = imagen;
  }

  cerrarPreview() {
    this.imagenSeleccionada = null;
  }

  getImagenUrl(path: string | null | undefined): string {
    return (!path || path.trim() === '') ? this.DEFAULT_IMG : `${this.raiz_img}${path}`;
  }

  onImageError(event: Event) {
    (event.target as HTMLImageElement).src = this.DEFAULT_IMG;
  }

  // ==========================================================
  // 🔢 UTILIDADES
  // ==========================================================

  // Numeración segura: usa la página y tamaño del componente (source of truth del listado)
  getNumeroItemSeguro(index: number): number {
    const pagina = this.numPagina || 1;          // usa componente (no servicio) para evitar races
    const porPagina = this.tamPaginado || 5;
    return ((pagina - 1) * porPagina) + index + 1;
  }

  abrirDropdown(dropdown: any) {
    dropdown.open();
  }

  cerrarDropdown(dropdown: any) {
    dropdown.close();
  }


}