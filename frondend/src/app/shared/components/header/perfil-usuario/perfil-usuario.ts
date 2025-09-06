import { AfterContentInit, AfterViewChecked, AfterViewInit, ChangeDetectorRef, Component, OnInit } from '@angular/core';

import { AuthService } from '@/src/app/features/Aut/services/Auth.service';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { UsuariosDto } from '@/src/app/features/Aut/Dto/UsuariosDto';
import { EmpleadosDto } from '@/src/app/features/Aut/Dto/EmpleadosDto';
import { PerfilUsuarioService } from '@/src/app/features/Aut/services/perfilUsuario.service';

@Component({
  selector: 'app-perfil-usuario',
  templateUrl: './perfil-usuario.html',
  styleUrls: ['./perfil-usuario.css'],
  imports: [CommonModule],
})
export class PerfilUsuario implements AfterViewInit {
  role: string = '';
  idUsuario: number | null = null;
  usuario: UsuariosDto | null = null;
  empleado: EmpleadosDto | null = null;
  fotocon: string = '';
  listaDatos: {
    idUsuario: number;
    nombre: string;
    apellido: string;
    foto: string | null;
    rol: string;
  }[] = [];

  constructor(
    private perfilService: PerfilUsuarioService,
    private authService: AuthService,
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngAfterViewInit(): void {
    //Called after ngAfterContentInit when the component's view has been initialized. Applies to components only.
    //Add 'implements AfterViewInit' to the class.
  
    this.role = this.authService.getRole();
    this.idUsuario = this.authService.getUserId();

    this.perfilService.getUsuarios().subscribe((usuarios) => {
      const usuarioEncontrado = usuarios.find((u) => u.id_Usuario === this.idUsuario);
      if (!usuarioEncontrado) return;
      this.usuario = usuarioEncontrado;

      this.perfilService.getEmpleadoById(usuarioEncontrado.id_Empleado).subscribe((empleado) => {
        this.empleado = empleado;

        // Aquí cortamos la ruta de la foto
        let nuevaRutaFoto = '';
        if (empleado.fotoUrl) {
          // Suponiendo que la ruta es algo como '/uploads/empleados/d474874f-7b4d-4f7f-b412-82394bc8d375.png'
          const partesRuta = empleado.fotoUrl.split('/');
          const archivoFoto = partesRuta[partesRuta.length - 1];
          nuevaRutaFoto = archivoFoto; // Ya solo te quedas con el nombre de la foto
        }

        const datosUsuario = {
          idUsuario: this.usuario!.id_Usuario,
          nombre: this.usuario!.nombre_Usuario,
          apellido: empleado.apellidos,
          foto: nuevaRutaFoto,
          rol: this.role,
        };

        this.listaDatos = [datosUsuario];
        this.perfilService.getImage('small', nuevaRutaFoto).subscribe((blob) => {
    
          this.listaDatos[0].foto = URL.createObjectURL(blob);
          console.log(`Foto convertida para ${this.listaDatos[0].nombre}:`, this.listaDatos[0].foto);
            this.cdr.detectChanges();
        });

        console.log('PerfilUsuario - listaDatos cargada:', this.listaDatos);
        this.cdr.detectChanges();
      });
    });
  }
}
