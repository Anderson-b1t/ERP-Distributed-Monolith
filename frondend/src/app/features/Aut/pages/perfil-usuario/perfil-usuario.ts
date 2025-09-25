import { ChangeDetectorRef, Component, Input, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { PerfilUsuarioService, UsuarioCompleto } from '@/src/app/features/Aut/services/perfilUsuario.service';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { modalPerfilUsuario } from '../../components/Modal/ModalPerfilUsuario';
import { ModalConfiguracionUsuario } from '../../components/Modal/ModalConfiguracion';


@Component({
  selector: 'app-perfil-usuario',
  standalone: true,
  templateUrl: './perfil-usuario.html',
  styleUrls: ['./perfil-usuario.css'],
  imports: [CommonModule, modalPerfilUsuario, ModalConfiguracionUsuario],
})
export class PerfilUsuario implements OnInit {
  @Input() usuario: UsuarioCompleto | null = null;
  usuario$!: Observable<UsuarioCompleto>;

  private modalService = inject(NgbModal);

  constructor(
    private perfilService: PerfilUsuarioService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.usuario) {
      const idUsuario = this.authService.getUserId();
      if (idUsuario != null) {
        this.usuario$ = this.perfilService.getUsuarioCompleto(idUsuario);
      }
      this.authService.cargarUsuario();
    }
  }

  get usuarios$() {
    return this.authService.usuarios$;
  }

  onPerfilActualizado() {
    this.authService.cargarUsuario();
    this.cdr.detectChanges();
  }

  abrirModalPerfil() {
    const modalRef = this.modalService.open(modalPerfilUsuario, { size: 'lg', centered: true });
    modalRef.closed.subscribe(() => {
      this.authService.cargarUsuario();
      this.cdr.detectChanges();
    });
  }

  abrirModalConfiguracionPerfil() {
    const modalRef = this.modalService.open(ModalConfiguracionUsuario, { size: 'lg', centered: true });
    modalRef.closed.subscribe(() => {
      this.authService.cargarUsuario();
      this.cdr.detectChanges();
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
  }
}
