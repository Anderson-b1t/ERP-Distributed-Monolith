import { Component, inject, ViewChild } from '@angular/core';
import { MensajeService } from '../../services/eventos.service';
import { NgbModal, NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { CombustibleService } from '../../services/Combustible.service';
import { Subject, take } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '@/src/environments/environment';
import { ModalRegEdiCombustible } from '../ModalsAccion/modal-reg-edi-combustible/ModalRegEdiCombustible';

@Component({
  selector: 'app-TablaCombustible',
  imports: [AsyncPipe, NgbModule, FormsModule],
  templateUrl: './TablaCombustible.html',
  styleUrl: './TablaCombustible.css'
})
export class TablaCombustible {
  @ViewChild('modalConfirmacion') modalConfirmacion: any;

  // 🔧 Configuración general
  private readonly raiz_img=environment.Raiz_img;
  private readonly DEFAULT_IMG = environment.DEFAULT_IMG;

  // 🧩 Estado del componente
  imagenSeleccionada: string | null = null;

  // 🔢 Control de datos y paginación
  busquedaPor = '';
  numPagina = 1;
  tamPaginado = 5;

  // 🧠 Servicios inyectados
  public _servicioCombustible= inject(CombustibleService);
  private _servicioMensaje = inject(MensajeService);

  // 🔄 Observables
  combustibles$ = this._servicioCombustible.listPagCombustible$;
  total$ = this._servicioCombustible.total$;
  loading$ = this._servicioCombustible.loading$;

  constructor(private modalService: NgbModal) { }

  ngOnInit() {
    this.cargarDatos();
  }

  // ==========================================================
  // 🔍 CARGA Y BÚSQUEDA DE DATOS
  // ==========================================================

  cargarDatos() {
    // ✅ sincronizas el estado del componente con el servicio
    this._servicioCombustible.NumPagina = this.numPagina;
    this._servicioCombustible.TamPaginado = this.tamPaginado;
    this._servicioCombustible.BusquedaPor = this.busquedaPor;

    this._servicioCombustible.getRegistrosPaginadosCombustible(
      this.numPagina,
      this.tamPaginado,
      this.busquedaPor)   
      .pipe(take(1)) 
      .subscribe({next: () => {
        // Nada que asignar aquí: el servicio ya actualiza ListPagMaquina y total$
        // Pero dejamos la suscripción para capturar errores si los hay.
      },
      error: (err) => {
        console.error('Error al cargar maquinarias:', err);
      }});
  }

  onSearch(event: Event): void {
    const term = (event.target as HTMLInputElement).value?.trim() ?? '';
    if (term === this.busquedaPor) return; // evita recargas innecesarias
    this.busquedaPor = term;
    this.numPagina = 1;                      // ir a la página 1 al buscar
    this._servicioCombustible.NumPagina = 1;
    this.cargarDatos();
  }

  clearSearch(): void {
    if (!this.busquedaPor) return;
    this.busquedaPor = '';
    this.numPagina = 1;
    this._servicioCombustible.BusquedaPor = '';
    this._servicioCombustible.NumPagina = 1;
    this.cargarDatos();
  }

  onPageSizeChange(): void {
    this.numPagina = 1;
    this._servicioCombustible.TamPaginado = this.tamPaginado;
    this._servicioCombustible.NumPagina = 1;
    this.cargarDatos();
  }
  // ==========================================================
  // 🧰 ACCIONES PRINCIPALES
  // ==========================================================
  RegistrarEditarCombustible(id?: number){
    const modalRef = this.modalService.open(ModalRegEdiCombustible, {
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

  Eliminar(id: number){
    const modalRef = this.modalService.open(this.modalConfirmacion, {
      backdrop: 'static',
      centered: true
    });

    modalRef.result.then(
      (resultado) => {
        if (resultado === 'confirmado') {
          this._servicioCombustible
            .deleteCombustibleById(id)
            .pipe(take(1))
            .subscribe(() => {
              this.cargarDatos();
              this._servicioMensaje.exito("Se Elimino correctamente");
            });
        }
      },
      () => {} // cancelado → no hacer nada
    );
  }


  // ==========================================================
  // 🖼️ IMÁGENES
  // ==========================================================

  getImagenUrl(path: string | null | undefined): string {
    return (!path || path.trim() === '') ? this.DEFAULT_IMG : `${this.raiz_img}${path}`;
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


  // ==========================================================
  // 🔢 UTILIDADES
  // ==========================================================
  getNumeroItemSeguro(index: number): number {
    const pagina = this.numPagina || 1;          
    const porPagina = this.tamPaginado || 5;
    return ((pagina - 1) * porPagina) + index + 1;
  }
}
