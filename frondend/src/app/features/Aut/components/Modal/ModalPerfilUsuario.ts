import { Component, OnInit, Input, ChangeDetectorRef } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { EmpleadosDto } from "../../Dto/EmpleadosDto";

import { finalize } from 'rxjs/operators';
import { PerfilUsuarioService } from "../../services/perfilUsuario.service";
import { AuthService } from "../../services/Auth.service";


@Component({
  selector: 'app-modal-perfil-usuario',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal fade" id="miPerfilModal" tabindex="-1" aria-labelledby="miPerfilLabel" aria-hidden="true">
      <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content text-dark">
          <div class="modal-header bg-dark text-white">
            <h5 class="modal-title fw-bold" id="miPerfilLabel">Mi Perfil</h5>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Cerrar"></button>
          </div>

          <div class="modal-body" *ngIf="!loading; else loadingTpl">
            <div class="row g-3">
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
              </div>

              <div class="col-md-6">
                <label>DNI</label>
                <input class="form-control" [value]="perfil.dni" readonly />
              </div>

              <div class="col-md-6">
                <label>Nombres</label>
                <input class="form-control" [value]="perfil.nombres" readonly />
              </div>

              <div class="col-md-6">
                <label>Apellidos</label>
                <input class="form-control" [value]="perfil.apellidos" readonly />
              </div>

              <div class="col-md-6">
                <label>Teléfono</label>
                <input class="form-control" [value]="perfil.telefono || '—'" readonly />
              </div>

              <div class="col-md-12">
                <label>Dirección</label>
                <input class="form-control" [value]="perfil.direccion || '—'" readonly />
              </div>

              <div class="col-md-6">
                <label>Correo</label>
                <input class="form-control" [value]="perfil.correo || '—'" readonly />
              </div>

              <div class="col-md-6">
                <label>Fecha de nacimiento</label>
              <input class="form-control" [value]="perfil.fecha_Nacimiento ? (perfil.fecha_Nacimiento | date:'dd/MM/yyyy') : '—'" readonly />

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
            <button class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
          </div>
        </div>
      </div>
    </div>
  `
})
export class modalPerfilUsuario implements OnInit {

  perfil!: EmpleadosDto & { fotoUrl: string };
  loading = true;

  constructor(
    private perfilService: PerfilUsuarioService,
    private cdr: ChangeDetectorRef,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.cargarPerfil(); 
    this.cdr.detectChanges();
  }

  cargarPerfil() {
    const idUsuario = this.authService.getUserId();
    if (!idUsuario) {
      console.warn('No se encontró idUsuario');
      this.loading = false;
      return;
    }

    this.perfilService.getUsuarioCompleto(idUsuario).pipe(
      finalize(() => {
        this.loading = false;
        this.cdr.detectChanges();
      })
    ).subscribe({
      next: (usuarioCompleto) => {
        const idEmpleado = usuarioCompleto.usuario.id_Empleado;
        if (!idEmpleado) return;

        this.loading = true;
        this.perfilService.getEmpleadoConFoto(idEmpleado).pipe(
          finalize(() => {
            this.loading = false;
            this.cdr.detectChanges();
          })
        ).subscribe({
          next: (empleadoConFoto) => {
            this.perfil = empleadoConFoto;
          },
          error: (err) => {
            console.error('Error cargando empleado con foto:', err);
            this.perfil = {
              id_Empleado: 0, dni: '', nombres: '', apellidos: '',
              telefono: '', direccion: '', correo: '', fecha_Nacimiento: '', fotoUrl: ''
            };
          }
        });
      },
      error: (err) => {
        console.error('Error cargando usuario completo:', err);
        this.loading = false;
      }
    });
  }
}

