import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin, of } from 'rxjs';
import { environment } from '@/src/environments/environment';
import { UsuariosDto } from '../Dto/UsuariosDto';
import { EmpleadosDto } from '../Dto/EmpleadosDto';
import { map, switchMap } from 'rxjs/operators';
import { BehaviorSubject } from 'rxjs';
export interface UsuarioCompleto {
  usuario: UsuariosDto;
  empleado: EmpleadosDto;
  foto: string;  // URL de la imagen
  nuevaRutaFoto: string; // Ruta original de la foto
}

@Injectable({
  providedIn: 'root',
})
export class PerfilUsuarioService {
  private urlBase = `${environment.apiURL}Usuarios`;
  private urlBase2 = `${environment.apiURL}Empleados`;
  private urlBase3 = 'https://localhost:7264/api/Imagenes';

  private usuarioCompletoSubject = new BehaviorSubject<UsuarioCompleto | null>(null);
  usuarioCompleto$ = this.usuarioCompletoSubject.asObservable();

  constructor(private http: HttpClient) {}


  cargarUsuario(idUsuario: number): void {
  this.getUsuarioCompleto(idUsuario).subscribe({
    next: (usuarioCompleto) => this.usuarioCompletoSubject.next(usuarioCompleto),
    error: (err) => {
      console.error('Error cargando usuario:', err);
      this.usuarioCompletoSubject.next(null);
    }
  });
}


  getImage(size: 'small' | 'medium' | 'large', fileName: string): Observable<Blob> {
    const url = `${this.urlBase3}/${size}/${fileName}`;
    return this.http.get(url, { responseType: 'blob' });
  }

  getUsuarios(): Observable<UsuariosDto[]> {
    return this.http.get<UsuariosDto[]>(this.urlBase);
  }

  getEmpleadoById(id: number): Observable<EmpleadosDto> {
    return this.http.get<EmpleadosDto>(`${this.urlBase2}/${id}`);
  }

  // Este método retorna un Observable<UsuarioCompleto> correctamente
getUsuarioCompleto(idUsuario: number): Observable<UsuarioCompleto> {
  return this.getUsuarios().pipe(
    map((usuarios: UsuariosDto[]) => {
      const usuario = usuarios.find(u => u.id_Usuario === idUsuario);
      if (!usuario) throw new Error('Usuario no encontrado');
      return usuario;
    }),
    switchMap((usuario: UsuariosDto) => {
      return this.getEmpleadoById(usuario.id_Empleado).pipe(
        switchMap((empleado: EmpleadosDto) => {
          let nuevaRutaFoto = '';
          if (empleado.fotoUrl) {
            const partesRuta = empleado.fotoUrl.split('/');
            nuevaRutaFoto = partesRuta[partesRuta.length - 1];
          }

          return this.getImage('small', nuevaRutaFoto).pipe(
            map((blob: Blob) => {
              const fotoURL = URL.createObjectURL(blob);

              return {
                usuario,
                empleado,
                nuevaRutaFoto,
                foto: fotoURL,
              } as UsuarioCompleto;
            })
          );
        })
      );
    })
  );
}


getUsuarioCompleto2(idUsuario: number): Observable<UsuarioCompleto> {
  return this.getUsuarios().pipe(
    map((usuarios: UsuariosDto[]) => {
      const usuario = usuarios.find(u => u.id_Usuario === idUsuario);
      if (!usuario) throw new Error('Usuario no encontrado');
      return usuario;
    }),
    switchMap((usuario: UsuariosDto) => {
      return this.getEmpleadoById(usuario.id_Empleado).pipe(
        map((empleado: EmpleadosDto) => {
          let nuevaRutaFoto = '';
          if (empleado.fotoUrl) {
            const partesRuta = empleado.fotoUrl.split('/');
            nuevaRutaFoto = partesRuta[partesRuta.length - 1];
          }

          // URL real del backend para la foto
          const fotoURL = nuevaRutaFoto 
            ? `${this.urlBase3}/small/${nuevaRutaFoto}` 
            : 'assets/img/default-user.png';

          return {
            usuario,
            empleado,
            nuevaRutaFoto,
            foto: fotoURL,
          } as UsuarioCompleto;
        })
      );
    })
  );
}



getEmpleadoConFoto(idEmpleado: number): Observable<EmpleadosDto & { fotoUrl: string }> {
  return this.getEmpleadoById(idEmpleado).pipe(
    switchMap((empleado) => {
      if (!empleado.fotoUrl) {
        // No tiene foto, devolvemos sin cambiar nada
        return of({ ...empleado, fotoUrl: '' });
      }
      const partesRuta = empleado.fotoUrl.split('/');
      const nombreFoto = partesRuta[partesRuta.length - 1];

      // Obtenemos la imagen tamaño medium
      return this.getImage('medium', nombreFoto).pipe(
        map(blob => {
          const fotoURL = URL.createObjectURL(blob);
          return { ...empleado, fotoUrl: fotoURL };
        })
      );
    })
  );
}

// En perfilUsuario.service.ts
updateEmpleado(id: number, empleado: Partial<EmpleadosDto>): Observable<any> {
  return this.http.put(`${this.urlBase2}/${id}`, empleado);
}

updateUsuario(id: number, usuario: Partial<UsuariosDto>): Observable<any> {
  return this.http.put(`${this.urlBase}/${id}`, usuario);
}

uploadFotoEmpleado(idEmpleado: number, file: File): Observable<string> {
  const formData = new FormData();
  formData.append('foto', file);

  return this.http.post<{ message: string; url: string }>(
    `${this.urlBase2}/upload-photo/${idEmpleado}`,
    formData
  ).pipe(
    map(response => response.url) 
  );
}




}
