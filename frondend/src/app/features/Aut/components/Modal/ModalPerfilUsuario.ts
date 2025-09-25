import { Component, OnInit, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { EmpleadosDto } from '../../Dto/EmpleadosDto';
import { PerfilUsuarioService } from '../../services/perfilUsuario.service';
import { AuthService } from '../../services/Auth.service';
import { finalize } from 'rxjs/operators';
import { NgbActiveModal } from '@ng-bootstrap/ng-bootstrap';

@Component({
  selector: 'app-modal-perfil-usuario',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="modal-header bg-dark text-white">
      <h5 class="modal-title fw-bold">Mi Perfil</h5>
      <button type="button" class="btn-close btn-close-white" aria-label="Cerrar" (click)="activeModal.close()"></button>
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
      <button class="btn btn-secondary" (click)="activeModal.close()">Cerrar</button>
    </div>
  `
})
export class modalPerfilUsuario implements OnInit {

  perfil!: EmpleadosDto & { fotoUrl: string };
  loading = true;

  private authService = inject(AuthService);
  private perfilService = inject(PerfilUsuarioService);
  private cdr = inject(ChangeDetectorRef);
  constructor(public activeModal: NgbActiveModal) {}

  ngOnInit() {
    this.cargarPerfil();
  }

  cargarPerfil() {
    const idUsuario = this.authService.getUserId();
    if (!idUsuario) {
      this.loading = false;
      return;
    }

    this.perfilService.getUsuarioCompleto(idUsuario).pipe(
      finalize(() => this.cdr.detectChanges())
    ).subscribe(usuarioCompleto => {
      const idEmpleado = usuarioCompleto.usuario.id_Empleado;
      if (!idEmpleado) return;

      this.perfilService.getEmpleadoConFoto(idEmpleado).subscribe(empleadoConFoto => {
        this.perfil = empleadoConFoto;
        this.loading = false;
        this.cdr.detectChanges();
      });
    });
  }
}
