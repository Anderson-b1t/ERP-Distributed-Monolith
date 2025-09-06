import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { PerfilUsuarioService } from '../../services/perfilUsuario.service';
import { PerfilDto } from '../../Dto/PerfilDto';
import { AuthService } from '@/src/app/features/Aut/services/Auth.service';

@Component({
  standalone: true,
  selector: 'app-perfil-usuario',
  templateUrl: './perfil-usuario.html',
  styleUrls: ['./perfil-usuario.css']
})
export class PerfilUsuario implements OnInit, OnDestroy {
  usuario: PerfilDto = {
    id_Usuario: 0,
    nombre: '',
    apellido: '',
    foto: '',
    cargo: ''
  };
  mostrarPerfil = false;
  cargando = true; // spinner
  private roleSubscription!: Subscription;

  constructor(
    private perfilService: PerfilUsuarioService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    const idUsuario = this.authService.getUserId();
    if (!idUsuario) {
      console.error('No se pudo obtener el ID del usuario desde el token');
      this.cargando = false;
      return;
    }

    // Carga segura de usuario
    this.perfilService.getUsuarioById(idUsuario).subscribe({
      next: usuario => {
        const perfil: PerfilDto = {
          id_Usuario: usuario.id_Usuario,
          nombre: usuario.nombre_Usuario || 'Sin nombre',
          apellido: usuario.rol || '',
          foto: 'assets/img/default-user.png',
          cargo: this.authService.getRole()
        };

        // Si hay empleado, carga sus datos
        if (usuario.id_Empleado) {
          this.perfilService.getEmpleadoById(usuario.id_Empleado).subscribe({
            next: empleado => {
              perfil.nombre = empleado.nombres || perfil.nombre;
              perfil.apellido = empleado.apellidos || perfil.apellido;
              perfil.foto = empleado.fotoUrl || perfil.foto;
              this.usuario = perfil;
              this.cargando = false;
              this.mostrarPerfil = true;
            },
            error: err => {
              console.error('Error al cargar empleado', err);
              this.usuario = perfil;
              this.cargando = false;
              this.mostrarPerfil = true;
            }
          });
        } else {
          this.usuario = perfil;
          this.cargando = false;
          this.mostrarPerfil = true;
        }
      },
      error: err => {
        console.error('Error al cargar usuario', err);
        this.usuario = { id_Usuario: 0, nombre: 'Error', apellido: '', foto: 'assets/img/default-user.png', cargo: '' };
        this.cargando = false;
        this.mostrarPerfil = true;
      }
    });

    // Suscribirse a cambios de rol
    this.roleSubscription = this.authService.role$.subscribe(role => {
      if (this.usuario) this.usuario.cargo = role;
    });
  }

  ngOnDestroy(): void {
    if (this.roleSubscription) this.roleSubscription.unsubscribe();
  }

  logout() {
    this.authService.logout();
  }
}
