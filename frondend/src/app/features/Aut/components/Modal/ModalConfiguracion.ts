import { Component, OnInit, ChangeDetectorRef, inject, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs/operators';
import { PerfilUsuarioService } from '../../services/perfilUsuario.service';
import { AuthService } from '../../services/Auth.service';
import { forkJoin } from 'rxjs';
import { modalConfiguracionPerfilDto } from '../../Dto/modalConfiguracionPerfilDto';
import { MensajeService } from 'src/app/core/services/eventos.service';

declare var bootstrap: any;
@Component({
  selector: 'app-modal-configuracion-usuario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div
      class="modal fade"
      id="configModal"
      tabindex="-1"
      aria-labelledby="configModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content text-dark">
          <div class="modal-header bg-dark text-white">
            <h5 class="modal-title fw-bold" id="configModalLabel">Configuración del Perfil</h5>
            <button
              type="button"
              class="btn-close btn-close-white"
              data-bs-dismiss="modal"
              aria-label="Cerrar"
            ></button>
          </div>

          <div class="modal-body" *ngIf="!loading; else loadingTpl">
            <div class="row g-3">
              <!-- Imagen -->
              <div class="col-12 text-center mb-3">
                <img
                  *ngIf="perfil.fotoUrl; else sinFoto"
                  [src]="perfil.fotoUrl"
                  class="rounded-circle shadow"
                  style="width: 120px; height: 120px; object-fit: cover;"
                />
                <ng-template #sinFoto>
                  <div
                    class="bg-secondary text-white d-inline-flex justify-content-center align-items-center rounded-circle"
                    style="width: 120px; height: 120px;"
                  >
                    <i class="bi bi-person" style="font-size: 2rem;"></i>
                  </div>
                </ng-template>

                <!-- Subir nueva imagen -->
                <div class="mt-2">
                  <label for="fotoInput" class="btn btn-sm btn-outline-primary">Cambiar foto</label>
                  <input
                    id="fotoInput"
                    type="file"
                    accept="image/*"
                    (change)="onFotoSeleccionada($event)"
                    hidden
                  />
                </div>
              </div>

              <!-- Campos -->
              <div class="col-md-6">
                <label>DNI</label>
                <input class="form-control" [(ngModel)]="perfil.dni" />
              </div>

              <div class="col-md-6">
                <label>Nombres</label>
                <input class="form-control" [(ngModel)]="perfil.nombres" />
              </div>

              <div class="col-md-6">
                <label>Apellidos</label>
                <input class="form-control" [(ngModel)]="perfil.apellidos" />
              </div>

              <div class="col-md-6">
                <label>Teléfono</label>
                <input class="form-control" [(ngModel)]="perfil.telefono" />
              </div>

              <div class="col-md-12">
                <label>Dirección</label>
                <input class="form-control" [(ngModel)]="perfil.direccion" />
              </div>

              <div class="col-md-6">
                <label>Correo</label>
                <input class="form-control" [(ngModel)]="perfil.correo" />
              </div>

              <div class="col-md-6">
                <label>Fecha de nacimiento</label>
                <input class="form-control" [(ngModel)]="perfil.fecha_Nacimiento" type="date" />
              </div>

              <div class="col-md-6">
                <label>Usuario</label>
                <input class="form-control" [(ngModel)]="perfil.nombre_Usuario" type="text" />
              </div>

              <div class="col-md-6">
                <label>Contraseña</label>
                <input class="form-control" [(ngModel)]="perfil.contrasena" type="password" />
              </div>
            </div>
          </div>

          <ng-template #loadingTpl>
            <div class="text-center my-5">
              <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Cargando...</span>
              </div>
            </div>
          </ng-template>

          <div class="modal-footer">
            <button class="btn btn-primary" (click)="guardarCambios()">Guardar cambios</button>
            <button class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ModalConfiguracionUsuario implements OnInit {
  @Output() perfilActualizado = new EventEmitter<void>();

  perfilOriginal!: modalConfiguracionPerfilDto;
  perfil!: modalConfiguracionPerfilDto;
  loading = true;
  selectedFile: File | null = null;
  private _servicioMensaje = inject(MensajeService);
  constructor(
    private perfilService: PerfilUsuarioService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    const idUsuario = this.authService.getUserId();
    if (!idUsuario) {
      console.error('No hay idUsuario');
      this.loading = false;
      return;
    }

    const modalElement = document.getElementById('configModal');
    if (modalElement) {
      modalElement.addEventListener('hidden.bs.modal', () => {
        this.perfil = { ...this.perfilOriginal }; // reset
        this.selectedFile = null;
        this.cdr.detectChanges();
      });
    }

    this.perfilService.getUsuarioCompleto(idUsuario).subscribe({
      next: (usuarioCompleto) => {
        const idEmpleado = usuarioCompleto.usuario.id_Empleado;

        this.perfilService.getEmpleadoConFoto(idEmpleado).subscribe({
          next: (empleadoConFoto) => {
            const datos = {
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
              nombre_Usuario: usuarioCompleto.usuario.nombre_Usuario,
            };

            this.perfilOriginal = { ...datos };
            this.perfil = { ...datos };
            this.loading = false;
            this.cdr.detectChanges();
          },
        });
      },
      error: (err) => {
        console.error('Error cargando usuario completo', err);
        this.loading = false;
      },
    });

    this.guardarCambios();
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
        fotoUrl: this.perfil.fotoUrl,
      };

      const usuarioData = {
        contrasena: this.perfil.contrasena,
        nombre_Usuario: this.perfil.nombre_Usuario,
      };

      forkJoin([
        this.perfilService.updateEmpleado(this.perfil.id_Empleado, empleadoData),
        this.perfilService.updateUsuario(this.perfil.id_Empleado, usuarioData),
      ])
        .pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          }),
        )
        .subscribe({
          next: () => {
            this._servicioMensaje.exito('Perfil actualizado correctamente.');
            this.perfilActualizado.emit();
            this.cerrarModal();

            setTimeout(() => {
              window.location.reload();
            }, 800);
          },
          error: (err) => {
            console.error('Error actualizando perfil:', err);
            this._servicioMensaje.error('Error al actualizar el perfil.');
          },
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
          this._servicioMensaje.error('Error subiendo la imagen:');
          this.loading = false;
          alert('Error al subir la imagen.');
        },
      });
    } else {
      actualizarDatos();
      this.cdr.detectChanges();
    }
  }

  cerrarModal(): void {
    const modalElement = document.getElementById('configModal');
    if (modalElement) {
      // @ts-ignore: Bootstrap no tiene tipos TS por defecto aquí
      const modalInstance =
        bootstrap.Modal.getInstance(modalElement) || new bootstrap.Modal(modalElement);
      modalInstance.hide();
    }
    this.cdr.detectChanges();
  }
}
