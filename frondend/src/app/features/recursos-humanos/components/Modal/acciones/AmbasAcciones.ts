import { Component, inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { EmpleadosDto, UpdateEmpleadoDto } from '../../../Dto/registro-personalDto';
import { EmpleadoService } from '../../../services/registroPersonal.service';
import { CommonModule } from '@angular/common';
import { MensajeService } from '@/src/app/core/services/eventos.service';

@Component({
  standalone: true,
  selector: 'app-editar-empleado',
  templateUrl: './ModalEditar.html',
  imports: [CommonModule, ReactiveFormsModule],
})
export class EditarEmpleado implements OnInit {
  @Input() empleado!: EmpleadosDto; // El empleado que se va a editar
  formEmpleado!: FormGroup;
  private mensaje = inject(MensajeService);

  fotoPreview: string | ArrayBuffer | null = null;
  archivoSeleccionado: File | null = null;

  constructor(
    private fb: FormBuilder,
    private empleadoService: EmpleadoService,
    public activeModal: NgbActiveModal,
  ) {}

 ngOnInit(): void {
  // Extraer solo el nombre de la foto para el preview
  this.fotoPreview = this.empleado.fotoUrl ? `${this.empleado.fotoUrl}` : null;
  this.formEmpleado = this.fb.group({
    dni: [this.empleado.dni, [Validators.required, Validators.minLength(8)]],
    nombres: [this.empleado.nombres, Validators.required],
    apellidos: [this.empleado.apellidos, Validators.required],
    telefono: [this.empleado.telefono],
    direccion: [this.empleado.direccion],
    correo: [this.empleado.correo, Validators.email],
    fecha_Nacimiento: [this.empleado.fecha_Nacimiento],
    fotoUrl: [this.empleado.fotoUrl],
  });
}



  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      this.archivoSeleccionado = input.files[0];

      const reader = new FileReader();
      reader.onload = (e) => {
        this.fotoPreview = e.target?.result ?? null;
      };
      reader.readAsDataURL(this.archivoSeleccionado);
    }
  }

  abrirPreview(url: string | ArrayBuffer | null) {
    if (!url) return;
    const imageUrl = typeof url === 'string' ? url : '';
    window.open(imageUrl, '_blank');
  }


 actualizarEmpleado() {
    if (this.formEmpleado.invalid) return;

    // Función que ejecuta la actualización, considerando si se subió foto
    const actualizarDatos = (fotoUrl?: string) => {
      const dto: UpdateEmpleadoDto = {
        dni: this.formEmpleado.value.dni,
        nombres: this.formEmpleado.value.nombres,
        apellidos: this.formEmpleado.value.apellidos,
        telefono: this.formEmpleado.value.telefono || '',
        direccion: this.formEmpleado.value.direccion || '',
        correo: this.formEmpleado.value.correo || '',
        fecha_Nacimiento: this.formEmpleado.value.fecha_Nacimiento || '',
        fotoUrl: (fotoUrl ?? this.empleado.fotoUrl) ?? undefined

      };

      this.empleadoService.updateEmpleado(this.empleado.id_Empleado, dto).subscribe({
        next: (res) => {
          this.mensaje.exito('Empleado actualizado con éxito');
          this.activeModal.close(res);
        },
        error: (err) => {
          this.mensaje.error('Error al actualizar el empleado');
        },
      });
    };

    // Si se seleccionó una nueva foto, primero la subimos
    if (this.archivoSeleccionado) {
      this.empleadoService.subirFoto(this.empleado.id_Empleado, this.archivoSeleccionado)
        .subscribe({
          next: (res) => {
            actualizarDatos(res.url); // la URL completa devuelta por el backend
          },
          error: () => {
            this.mensaje.error('Error al subir la foto');
          },
        });
    } else {
      // Si no se cambió la foto
      actualizarDatos();
    }
  }
}



@Component({
  standalone: true,
  selector: 'app-eliminar-empleado',
  templateUrl: './ModalEliminar.html',
  imports: [CommonModule, ReactiveFormsModule],
})
export class EliminarEmpleado {
  @Input() empleado!: EmpleadosDto;
  private mensaje = inject(MensajeService);

  constructor(
    private empleadoService: EmpleadoService,
    public activeModal: NgbActiveModal,
  ) {}

  confirmarEliminar() {
    if (!this.empleado) return;

    this.empleadoService.deleteEmpleado(this.empleado.id_Empleado).subscribe({
      next: () => {
        this.mensaje.exito('Empleado eliminado con éxito');
        this.activeModal.close(this.empleado.id_Empleado); // cerrar modal y pasar id eliminado
      },
      error: (err) => {
        if (err.status === 403) {
          this.mensaje.error('No tienes permiso para eliminar a este empleado');
        } else if (err.status === 404) {
          this.mensaje.error('Empleado no encontrado');
        } else {
          this.mensaje.error('Error al eliminar el empleado');
        }
      },
    });
  }
}
