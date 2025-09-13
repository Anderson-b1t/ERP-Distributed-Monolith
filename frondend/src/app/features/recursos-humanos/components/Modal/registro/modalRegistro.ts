import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { NgbActiveModal, NgbDatepickerModule, NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { CommonModule } from '@angular/common';
import { EmpleadoService } from '../../../services/registroPersonal.service';
import { CreateEmpleadoDto } from '../../../Dto/registro-personalDto';
import { MensajeService } from '@/src/app/core/services/eventos.service';

@Component({
  selector: 'app-modal-Registro',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, NgbDatepickerModule],
  templateUrl: './modalRegistro.html',
})
export class ModalRegistroEmpleado {
  private fb = inject(FormBuilder);
  private empleadoService = inject(EmpleadoService);
  activeModal = inject(NgbActiveModal);
  private mensaje = inject(MensajeService);

  form!: FormGroup;
  fotoSeleccionada: File | null = null;

  // Evento para notificar al padre cuando se crea un empleado
  @Output() empleadoCreado = new EventEmitter<void>();

  ngOnInit(): void {
    this.form = this.fb.group({
      dni: ['', [Validators.required, Validators.minLength(8), Validators.maxLength(8)]],
      nombres: ['', Validators.required],
      apellidos: ['', Validators.required],
      telefono: [
        '',
        [
          Validators.required,
          Validators.pattern(/^(\+51)?\d{9}$/), // opcional +51 y 9 dígitos
        ],
      ],
      direccion: [''],
        correo: ['', [ Validators.email]],
      fecha_Nacimiento: [null, Validators.required],
      fotoUrl: [''],
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.fotoSeleccionada = input.files[0];
      console.log('Archivo seleccionado:', this.fotoSeleccionada);
    }
  }
guardar() {
  if (this.form.valid) {
    const raw = this.form.value;

    // 🔹 Convertimos NgbDateStruct a ISO string para backend
    const fechaStruct: NgbDateStruct = raw.fecha_Nacimiento;
    const fechaISO = fechaStruct
      ? new Date(fechaStruct.year, fechaStruct.month - 1, fechaStruct.day).toISOString()
      : null;

    // 🔹 Construimos el DTO
    const empleado: CreateEmpleadoDto = {
      ...raw,
      fecha_Nacimiento: fechaISO,
       correo: raw.correo || null, 
      fotoUrl: raw.fotoUrl || '',
    };

    console.log('Empleado a registrar:', empleado);

    // 🔹 Crear empleado
    this.empleadoService.crearEmpleado(empleado).subscribe({
      next: (idEmpleado) => {
        if (!idEmpleado || typeof idEmpleado !== 'number') {
          this.mensaje.error('No se pudo obtener el ID del empleado');
          return;
        }

        this.mensaje.exito('Empleado registrado con éxito');

        // 🔹 Si seleccionó una foto, subirla
        if (this.fotoSeleccionada) {
          this.empleadoService.subirFoto(idEmpleado, this.fotoSeleccionada).subscribe({
            next: (res) => {
              console.log('Foto subida:', res.url);
              this.activeModal.close(true); // cerrar modal
            },
            error: (err) => {
              console.error('Error subiendo foto', err);
              this.mensaje.error('Error subiendo la foto del empleado');
            },
          });
        } else {
          this.activeModal.close(true); // cerrar modal si no hay foto
        }
      },
      error: (err) => {
        console.error('Error al registrar empleado', err);
        this.mensaje.error('Error al registrar empleado');
      },
    });
  }
}


  private pad(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
  }

  cancelar() {
    this.activeModal.dismiss('cancel');
  }
soloNumerosConMas(event: KeyboardEvent) {
  const input = event.target as HTMLInputElement;
  const tecla = event.key;

  // Solo permitir números y '+'
  const regex = /[0-9\+]/;
  if (!regex.test(tecla)) {
    event.preventDefault();
    return;
  }

  // Limitar a 12 caracteres
  if (input.value.length >= 12) {
    event.preventDefault();
  }
}

soloNumeros(event: KeyboardEvent) {
  const charCode = event.charCode;
  // Solo números (48–57) y permitir backspace (8)
  if (charCode !== 0 && (charCode < 48 || charCode > 57)) {
    event.preventDefault();
  }
}
soloLetras(event: KeyboardEvent) {
  const charCode = event.charCode;

  const regex = /^[a-zA-ZÀ-ÿ\s]+$/;

  if (charCode !== 0 && !regex.test(event.key)) {
    event.preventDefault();
  }
}



}
