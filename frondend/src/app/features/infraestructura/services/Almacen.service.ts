import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { environment } from '@/src/environments/environment';
import { AlmacenDto } from '../Dto/Almcacen.Dto';


@Injectable({
  providedIn: 'root'
})
export class AlmacenService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}Almacen`;

  constructor(private http: HttpClient) {}

  // 🔹 GET: api/Almacen
getAll(): Observable<AlmacenDto[]> {
  return this.http.get<{ data: AlmacenDto[], message: string, success: boolean }>(`${this.Urlbase}`)
    .pipe(
      map(response => response.data) // 👈 extrae solo el array
    );
}
getRaw() {
  return this.http.get<any>(`${this.Urlbase}`);
}

  // 🔹 GET: api/Almacen/{id}
  getById(id: number): Observable<AlmacenDto> {
    return this.http.get<AlmacenDto>(`${this.Urlbase}/${id}`);
  }

  // 🔹 POST: api/Almacen
  create(almacen: AlmacenDto): Observable<AlmacenDto> {
    return this.http.post<AlmacenDto>(`${this.Urlbase}`, almacen);
  }

  // 🔹 PUT: api/Almacen/{id}
  update(id: number, almacen: AlmacenDto): Observable<AlmacenDto> {
    return this.http.put<AlmacenDto>(`${this.Urlbase}/${id}`, almacen);
  }

  // 🔹 DELETE: api/Almacen/{id}
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.Urlbase}/${id}`);
  }

  getAlmacenesCampamentos(): Observable<AlmacenDto[]> {
  return this.http.get<AlmacenDto[]>(`${this.Urlbase}/almacenesCampamentos`);
}

}
