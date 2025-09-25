import { Component, OnInit, ChangeDetectorRef, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PerfilUsuarioService } from '../../services/perfilUsuario.service';
import { AuthService } from '../../services/Auth.service';
import { forkJoin } from 'rxjs';
import { finalize } from 'rxjs/operators';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';
import { modalConfiguracionPerfilDto } from '../../Dto/modalConfiguracionPerfilDto';
import { MensajeService } from 'src/app/core/services/eventos.service';

@Component({
  selector: 'app-modal-configuracion-usuario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-header bg-dark text-white">
      <h5 class="modal-title fw-bold">Configuración del Perfil</h5>
      <button type="button" class="btn-close btn-close-white" aria-label="Cerrar" (click)="activeModal.close()"></button>
    </div>

    <div class="modal-body" *ngIf="!loading; else loadingTpl">
      <div class="row g-3">
        <!-- Imagen -->
        <div class="col-12 text-center mb-3">
          <img *ngIf="perfil.fotoUrl; else sinFoto"
               [src]="perfil.fotoUrl"
               class="rounded-circle shadow"
               style="width: 120px; height: 120px; object-fit: cover;" />
          <ng-template #sinFoto>
            <div class="bg-secondary text-white d-inline-flex justify-content-center align-items-center rounded-circle"
                 style="width: 120px; height: 120px;">
              <i class="bi bi-person" style="font-size: 2rem;"></i>
            </div>
          </ng-template>

          <div class="mt-2">
            <label for="fotoInput" class="btn btn-sm btn-outline-primary">Cambiar foto</label>
            <input id="fotoInput" type="file" accept="image/*" (change)="onFotoSeleccionada($event)" hidden />
          </div>
        </div>

        <!-- Campos -->
        <div class="col-md-6"><label>DNI</label><input class="form-control" [(ngModel)]="perfil.dni" /></div>
        <div class="col-md-6"><label>Nombres</label><input class="form-control" [(ngModel)]="perfil.nombres" /></div>
        <div class="col-md-6"><label>Apellidos</label><input class="form-control" [(ngModel)]="perfil.apellidos" /></div>
        <div class="col-md-6"><label>Teléfono</label><input class="form-control" [(ngModel)]="perfil.telefono" /></div>
        <div class="col-md-12"><label>Dirección</label><input class="form-control" [(ngModel)]="perfil.direccion" /></div>
        <div class="col-md-6"><label>Correo</label><input class="form-control" [(ngModel)]="perfil.correo" /></div>
        <div class="col-md-6"><label>Fecha de nacimiento</label><input class="form-control" [(ngModel)]="perfil.fecha_Nacimiento" type="date" /></div>
        <div class="col-md-6"><label>Usuario</label><input class="form-control" [(ngModel)]="perfil.nombre_Usuario" type="text" /></div>
        <div class="col-md-6"><label>Contraseña</label><input class="form-control" [(ngModel)]="perfil.contrasena" type="password" /></div>
      </div>
    </div>

    <ng-template #loadingTpl>
      <div class="text-center my-5">
        <div class="spinner-border text-primary" role="status"><span class="visually-hidden">Cargando...</span></div>
      </div>
    </ng-template>

    <div class="modal-footer">
      <button class="btn btn-primary" (click)="guardarCambios()">Guardar cambios</button>
      <button class="btn btn-secondary" (click)="activeModal.close()">Cerrar</button>
    </div>
  `
})
export class ModalConfiguracionUsuario implements OnInit {
  @Output() perfilActualizado = new EventEmitter<void>();

  perfil: modalConfiguracionPerfilDto = {
    id_Empleado: 0,
    dni: '',
    nombres: '',
    apellidos: '',
    telefono: '',
    direccion: '',
    correo: '',
    fecha_Nacimiento: '',
    fotoUrl: '',
    contrasena: '',
    nombre_Usuario: ''
  };

  loading = true;
  selectedFile: File | null = null;

  private authService = inject(AuthService);
  private perfilService = inject(PerfilUsuarioService);
  private _servicioMensaje = inject(MensajeService);
  private cdr = inject(ChangeDetectorRef);

  constructor(public activeModal: NgbActiveModal) {}

  ngOnInit(): void {
    const idUsuario = this.authService.getUserId();
    if (!idUsuario) {
      this.loading = false;
      return;
    }

    this.perfilService.getUsuarioCompleto(idUsuario).subscribe(usuarioCompleto => {
      const idEmpleado = usuarioCompleto.usuario.id_Empleado;

      this.perfilService.getEmpleadoConFoto(idEmpleado).subscribe(empleadoConFoto => {
        this.perfil = {
          id_Empleado: empleadoConFoto.id_Empleado,
          dni: empleadoConFoto.dni,
          nombres: empleadoConFoto.nombres,
          apellidos: empleadoConFoto.apellidos,
          telefono: empleadoConFoto.telefono,
          direccion: empleadoConFoto.direccion,
          correo: empleadoConFoto.correo,
                  fecha_Nacimiento: empleadoConFoto.fecha_Nacimiento?.split('T')[0] || '',
          fotoUrl: empleadoConFoto.fotoUrl,
          contrasena: usuarioCompleto.usuario.contrasena,
          nombre_Usuario: usuarioCompleto.usuario.nombre_Usuario
        };
        this.loading = false;
        this.cdr.detectChanges();
      });
    });
  }

  onFotoSeleccionada(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.selectedFile = input.files[0];
    const reader = new FileReader();
    reader.onload = () => {
      this.perfil.fotoUrl = reader.result as string;
      this.cdr.detectChanges();
    };
    reader.readAsDataURL(this.selectedFile);
  }

  guardarCambios(): void {
    if (!this.perfil) return;
    this.loading = true;

    const actualizarDatos = () => {
      const empleadoData = {
        dni: this.perfil.dni,
        nombres: this.perfil.nombres,
        apellidos: this.perfil.apellidos,
        telefono: this.perfil.telefono,
        direccion: this.perfil.direccion,
        correo: this.perfil.correo,
        fecha_Nacimiento: this.perfil.fecha_Nacimiento,
        fotoUrl: this.perfil.fotoUrl
      };

      const usuarioData = {
        contrasena: this.perfil.contrasena,
        nombre_Usuario: this.perfil.nombre_Usuario
      };

      forkJoin([
        this.perfilService.updateEmpleado(this.perfil.id_Empleado, empleadoData),
        this.perfilService.updateUsuario(this.perfil.id_Empleado, usuarioData)
      ]).pipe(finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })).subscribe({
        next: () => {
          this._servicioMensaje.exito('Perfil actualizado correctamente.');
          this.perfilActualizado.emit();
          this.activeModal.close();
        },
        error: (err) => {
          console.error('Error actualizando perfil:', err);
          this._servicioMensaje.error('Error al actualizar el perfil.');
        }
      });
    };

    if (this.selectedFile) {
      this.perfilService.uploadFotoEmpleado(this.perfil.id_Empleado, this.selectedFile).subscribe({
        next: (fileName) => {
          this.perfil.fotoUrl = fileName;
          actualizarDatos();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this._servicioMensaje.error('Error subiendo la imagen.');
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
    } else {
      actualizarDatos();
      this.cdr.detectChanges();
    }
  }
}

