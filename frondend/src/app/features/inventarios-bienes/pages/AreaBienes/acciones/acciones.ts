import { Component, Input, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { RegistroBienService } from 'src/app/features/inventarios-bienes/services/registroBIen.service';
import { RecepcionBinesDto } from '../../../Dto/RecepcionBinesDto';

@Component({
  selector: 'app-Modaleditar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './Modaleditar.html',
})
export class ModalEditar {
  @Input() bien!: RecepcionBinesDto; // recibe el bien a editar

  formularioEditar!: FormGroup;
  archivoSeleccionado: File | null = null;

  private fb = inject(FormBuilder);
  private registroBienService = inject(RegistroBienService);
  public activeModal = inject(NgbActiveModal);

  ngOnInit() {
    this.formularioEditar = this.fb.group({
      nombre: [this.bien?.nombre || '', [Validators.required, Validators.maxLength(100)]],
      marca: [this.bien?.marca || null, Validators.maxLength(50)],
      codigo: [this.bien?.codigo || '', [Validators.required, Validators.maxLength(50)]],
      cantidadTotal: [this.bien?.cantidadTotal || 0, [Validators.required, Validators.min(1)]],
      unidad: [this.bien?.unidad || '', Validators.required],
      fecha: [this.bien?.fecha || new Date().toISOString().split('T')[0], Validators.required],
      tipoMovimiento: [this.bien?.tipoMovimiento || 'Ingreso Stock', Validators.required],
      categoriaNombre: [this.bien?.categoriaNombre || '', Validators.required],
      idCategoria: [this.bien?.idCategoria ?? null, Validators.required],
      imagen: [this.bien?.imagen || null],
      descripcion: [this.bien?.descripcion || null],
      idAlmacen: [this.bien?.idAlmacen ?? 1, Validators.required],
    });
  }

  // Cierra el modal sin guardar
  cerrar() {
    this.activeModal.dismiss();
  }

  // Captura archivo de imagen
  onFileChange(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.archivoSeleccionado = file;
    }
  }

  // Envía cambios al backend
  guardar() {
    if (this.formularioEditar.invalid) return;

    const actualizado: RegistrarBienDto = {
      ...this.bien,
      ...this.formularioEditar.value,
      imagen: this.archivoSeleccionado ? this.archivoSeleccionado.name : this.bien?.imagen || null,
    };

    this.registroBienService.update(this.bien.id_Bienes!, actualizado).subscribe({
      next: () => this.activeModal.close('ok'),
      error: (err) => console.error('Error al actualizar:', err),
    });
  }
}

@Component({
  selector: 'app-ModalEliminar',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './ModalEliminar.html',
})
export class ModalEliminar {
  @Input() bien!: RegistrarBienDto; // Recibimos el bien a eliminar

  cargando: boolean = false;

  constructor(
    private bienesService: RegistroBienService,
    public activeModal: NgbActiveModal,
  ) {}

  eliminar() {
    if (!this.bien.idBienes) return;

    this.cargando = true;
    this.bienesService.delete(this.bien.idBienes).subscribe({
      next: () => {
        this.cargando = false;
        this.activeModal.close('eliminado'); // Cerramos modal y enviamos respuesta
      },
      error: () => {
        this.cargando = false;
        // El servicio ya muestra el mensaje de error
      },
    });
  }

  cancelar() {
    this.activeModal.dismiss('cancelado');
  }
}
