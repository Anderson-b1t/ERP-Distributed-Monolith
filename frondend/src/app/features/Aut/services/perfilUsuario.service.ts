import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, forkJoin } from 'rxjs';
import { environment } from '@/src/environments/environment';
import { UsuariosDto } from '../Dto/UsuariosDto';
import { EmpleadosDto } from '../Dto/EmpleadosDto';
import { map, switchMap } from 'rxjs/operators';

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

  constructor(private http: HttpClient) {}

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

}
