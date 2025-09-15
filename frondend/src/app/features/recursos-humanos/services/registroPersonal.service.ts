import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { EmpleadosDto, CreateEmpleadoDto, UpdateEmpleadoDto } from '../Dto/registro-personalDto';
import { environment } from '@/src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class EmpleadoService {
  private Urlbase = `${environment.apiURL}Empleados`;

  constructor(private http: HttpClient) {}
  

crearEmpleado(empleado: CreateEmpleadoDto): Observable<number> {
  return this.http.post<number>(`${this.Urlbase}`, empleado);
}

  // 🔹 Obtener todos
getEmpleados() {
  return this.http.get<EmpleadosDto[]>(this.Urlbase).pipe(
    map(empleados =>
      empleados.map(e => ({
        ...e,
        fotoUrl: e.fotoUrl 
          ? `${environment.apiURL.replace('/api/', '')}${e.fotoUrl}` 
          : null
      }))
    )
  );
}

getEmpleadosAasignarBien() {
  return this.http.get<EmpleadosDto[]>(this.Urlbase);
}



  // 🔹 Obtener por id
  getEmpleadoById(id: number): Observable<EmpleadosDto> {
    return this.http.get<EmpleadosDto>(`${this.Urlbase}/${id}`);
  }

  // 🔹 Actualizar
  updateEmpleado(id: number, dto: UpdateEmpleadoDto): Observable<void> {
    return this.http.put<void>(`${this.Urlbase}/${id}`, dto);
  }

  // 🔹 Eliminar
  deleteEmpleado(id: number): Observable<void> {
    return this.http.delete<void>(`${this.Urlbase}/${id}`);
  }

        subirFoto(id: number, file: File) {
        const formData = new FormData();
        formData.append('foto', file);

        return this.http.post<{ message: string; url: string }>(
        `${this.Urlbase}/upload-photo/${id}`,
        formData
        );
    }



  
}
