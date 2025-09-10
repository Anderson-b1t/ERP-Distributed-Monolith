import { ChangeDetectorRef, Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import {
  PerfilUsuarioService,
  UsuarioCompleto,
} from '@/src/app/features/Aut/services/perfilUsuario.service';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';
import { modalPerfilUsuario } from '../../components/Modal/ModalPerfilUsuario';
import { ModalConfiguracionUsuario } from '../../components/Modal/ModalConfiguracion';


declare var bootstrap: any;
@Component({
  
  selector: 'app-perfil-usuario',
  standalone:true,
  templateUrl: './perfil-usuario.html',
  styleUrls: ['./perfil-usuario.css'],
  imports: [CommonModule, modalPerfilUsuario, ModalConfiguracionUsuario],
})
export class PerfilUsuario implements OnInit {
  usuario$: Observable<UsuarioCompleto> | undefined;
 @Input() usuario: UsuarioCompleto | null = null;
  constructor(
    private perfilService: PerfilUsuarioService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

    get usuarios$() {
    return this.authService.usuarios$;
  }

  ngOnInit(): void {
    const idUsuario = this.authService.getUserId();
    if (idUsuario != null) {
      this.usuario$ = this.perfilService.getUsuarioCompleto(idUsuario);
      this.usuario$.subscribe(() => {
      this.cdr.detectChanges(); 
    });
    }

    this.authService.cargarUsuario();
  }

  onPerfilActualizado() {
    this.authService.cargarUsuario(); 
     this.cdr.detectChanges();
  }

  @ViewChild('miPerfilModal') miPerfilModal!: ElementRef;

  abrirModalPerfil(event: MouseEvent) {
    event.preventDefault();

    // Usa Bootstrap JS para abrir el modal
    const modalEl = document.getElementById('miPerfilModal');
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
       modalEl.addEventListener('hidden.bs.modal', () => {
      this.authService.cargarUsuario();
      this.cdr.detectChanges();
    });
    }
  }
  @ViewChild('configModal') configModal!: ElementRef;

  abrirModalConfiguracionPerfil(event: MouseEvent) {
    event.preventDefault();
    const modalEl = document.getElementById('configModal');
    if (modalEl) {
      const modal = new bootstrap.Modal(modalEl);
      modal.show();
       modalEl.addEventListener('hidden.bs.modal', () => {
      this.authService.cargarUsuario();
      this.cdr.detectChanges(); 
    });
    }
  }

  cerrarSesion(): void {
  this.authService.logout();
}

}
