import { Component, inject } from '@angular/core';
import { RepuestoInsumoService } from '../../services/RepuestoInsumo.service';
import { MensajeService } from '../../services/eventos.service';
import { take } from 'rxjs';
import { environment } from '@/src/environments/environment';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModalRegEdiRepuesto } from '../ModalsAccion/modal-reg-edi-repuesto/ModalRegEdiRepuesto';

@Component({
  selector: 'app-TablaRepuestoInsumo',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaRepuestoInsumo.html',
  styleUrl: './TablaRepuestoInsumo.css'
})
export class TablaRepuestoInsumo {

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
  private _servicioRepuestoInsumo= inject(RepuestoInsumoService);
  private _servicioMensaje = inject(MensajeService);

  // 🔄 Observables
  repuestoInsumo$ = this._servicioRepuestoInsumo.listPagRepuestoInsumo$;
  total$ = this._servicioRepuestoInsumo.total$;
  loading$ = this._servicioRepuestoInsumo.loading$;

  constructor(private modalService: NgbModal) { }

  ngOnInit() {
  this.cargarDatos();
  }

  // ==========================================================
  // 🔍 CARGA Y BÚSQUEDA DE DATOS
  // ==========================================================

  cargarDatos() {

    // ✅ sincronizas el estado del componente con el servicio
    this._servicioRepuestoInsumo.NumPagina = this.numPagina;
    this._servicioRepuestoInsumo.TamPaginado = this.tamPaginado;
    this._servicioRepuestoInsumo.BusquedaPor = this.busquedaPor;

    this._servicioRepuestoInsumo.getRegistrosPaginadosRepuestoInsumo(
      this.numPagina,
      this.tamPaginado,
      this.busquedaPor

    )   .pipe(take(1)) 
      .subscribe({next: () => {
        // Nada que asignar aquí: el servicio ya actualiza ListPagMaquina y total$
        // Pero dejamos la suscripción para capturar errores si los hay.
      },
      error: (err) => {
        console.error('Error al cargar los repuestos:', err);
      }
    });
  }


  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value?.trim() ?? '';
    if (term === this.busquedaPor) return; // evita recargas innecesarias
    this.busquedaPor = term;
    this.numPagina = 1;                      // ir a la página 1 al buscar
    this._servicioRepuestoInsumo.NumPagina = 1;
    this.cargarDatos();
  }

  clearSearch(): void {
    if (!this.busquedaPor) return;
    this.busquedaPor = '';
    this.numPagina = 1;
    this._servicioRepuestoInsumo.BusquedaPor = '';
    this._servicioRepuestoInsumo.NumPagina = 1;
    this.cargarDatos();
  }
    onPageSizeChange(): void {
    this.numPagina = 1;
    this._servicioRepuestoInsumo.TamPaginado = this.tamPaginado;
    this._servicioRepuestoInsumo.NumPagina = 1;
    this.cargarDatos();
  }

  // ==========================================================
  // 🧰 ACCIONES PRINCIPALES
  // ==========================================================


  RegistrarEditarRepuesto(id?: number){
    const modalRef = this.modalService.open(ModalRegEdiRepuesto, {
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

  AgregarStock(id?: number){

  }

  Eliminar(id?: number){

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
  getNumeroItemSeguro(index: number): number {
    const pagina = this.numPagina || 1;          
    const porPagina = this.tamPaginado || 5;
    return ((pagina - 1) * porPagina) + index + 1;
  }
}
