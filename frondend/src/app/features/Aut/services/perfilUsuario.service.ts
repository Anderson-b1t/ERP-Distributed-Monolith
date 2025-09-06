import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { environment } from "@/src/environments/environment";
import { Observable } from "rxjs";
import { UsuariosDto } from "../Dto/UsuariosDto";
import { EmpleadosDto } from "../Dto/EmpleadosDto";

@Injectable({
  providedIn: 'root',
})
export class PerfilUsuarioService {
  private urlBase = `${environment.apiURL}Usuarios`;
  private urlBase2 = `${environment.apiURL}Empleados`;
  private urlBase3= 'https://localhost:7264/api/Imagenes';

  constructor(private http: HttpClient) {}

   getImage(size: 'small' | 'medium' | 'large', fileName: string): Observable<Blob> {
    const url = `${this.urlBase3}/${size}/${fileName}`;
    return this.http.get(url, { responseType: 'blob' });
  }

  getUsuarios(): Observable<UsuariosDto[]> {
    return this.http.get<UsuariosDto[]>(this.urlBase);
  }

  getUsuarioById(id: number): Observable<UsuariosDto> {
    return this.http.get<UsuariosDto>(`${this.urlBase}/${id}`);
  }

  getEmpleados(): Observable<EmpleadosDto[]> {
    return this.http.get<EmpleadosDto[]>(this.urlBase2);
  }

  getEmpleadoById(id: number): Observable<EmpleadosDto> {
    return this.http.get<EmpleadosDto>(`${this.urlBase2}/${id}`);
  }
}