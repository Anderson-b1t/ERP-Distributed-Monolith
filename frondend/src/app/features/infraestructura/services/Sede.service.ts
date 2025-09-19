import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/src/environments/environment';
import { TipoSedeDto } from '../Dto/TipoSedeDto';
import { SedeDto } from '../Dto/SedeDto';

@Injectable({
  providedIn: 'root',
})
export class SedeService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}tipoSede`;
  private Urlbase1 = `${this.endpoint}Sede/PorTipo`;
   private Urlbase2 = `${this.endpoint}Sede/with-tipo`;

  constructor(private http: HttpClient) {}

  getTipos(): Observable<TipoSedeDto[]> {
    return this.http.get<TipoSedeDto[]>(`${this.Urlbase}`);
  }

  getSedesPorTipo(idTipo: number): Observable<SedeDto[]> {
    return this.http.get<SedeDto[]>(`${this.Urlbase1}/${idTipo}`);
  }
   getSedesWithTipo(): Observable<SedeDto[]> {
    return this.http.get<SedeDto[]>(`${this.Urlbase2}`);
  }
  getSedePorAlmacen(idAlmacen: number): Observable<SedeDto> {
  return this.http.get<SedeDto>(`${this.endpoint}Sede/por-almacen/${idAlmacen}`);
}
}
