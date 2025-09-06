import { Component, OnInit } from '@angular/core';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { PerfilUsuarioService, UsuarioCompleto } from '@/src/app/features/Aut/services/perfilUsuario.service';
import { Observable } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-perfil-usuario',
  templateUrl: './perfil-usuario.html',
  styleUrls: ['./perfil-usuario.css'],
  imports:[CommonModule]
})
export class PerfilUsuario implements OnInit {
  usuario$: Observable<UsuarioCompleto> | undefined;

  constructor(
    private perfilService: PerfilUsuarioService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const idUsuario = this.authService.getUserId();
    if (idUsuario != null) {
      this.usuario$ = this.perfilService.getUsuarioCompleto(idUsuario);
    }
  }
}
