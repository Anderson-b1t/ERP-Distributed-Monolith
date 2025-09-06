import { Component, Input } from '@angular/core';
import { Router } from '@angular/router';
import { PerfilDto } from '../../Dto/PerfilDto';
import { PerfilUsuarioService } from '../../services/perfilUsuario.service';
import { UsuariosDto } from '../../Dto/UsuariosDto';
import { EmpleadosDto } from '../../Dto/EmpleadosDto';
import { forkJoin, switchMap } from 'rxjs';
@Component({
  standalone: true,
  selector: 'app-perfil-usuario',
  templateUrl: './perfil-usuario.html',
  styleUrls: ['./perfil-usuario.css']
})
export class PerfilUsuario {
usuario!: PerfilDto;

  constructor(private perfilService: PerfilUsuarioService) {}

  ngOnInit(): void {
    const idUsuario = 1; // Reemplaza con el ID del usuario actual

    // forkJoin ejecuta las llamadas en paralelo
    forkJoin({
      usuario: this.perfilService.getUsuarioById(idUsuario),
      // Esperamos al empleado correspondiente al usuario
      empleado: this.perfilService.getUsuarioById(idUsuario).pipe(
        // Usamos switchMap para encadenar la llamada al empleado
        switchMap((usuario: UsuariosDto) => 
          this.perfilService.getEmpleadoById(usuario.id_Empleado)
        )
      )
    }).subscribe({
      next: ({ usuario, empleado }) => {
        this.usuario = {
          id_Usuario: usuario.id_Usuario,
          nombre: empleado.nombres,
          apellido: empleado.apellidos,
          foto: empleado.fotoUrl || 'assets/img/default-user.png',
          cargo: usuario.rol,
        };
      },
      error: (err) => console.error('Error al cargar perfil', err),
    });
  }

  cambiarPerfil() {
    console.log('Cambiar perfil');
  }

  logout() {
    console.log('Cerrar sesión');
  }
}