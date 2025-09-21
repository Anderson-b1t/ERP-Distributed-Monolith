import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/src/environments/environment';
import {
  BienesSedeAlmacenDto,
  CreateBienesSedeAlmacenDto,
  UpdateBienesSedeAlmacenDto,
} from '../Dto/BienessedealmacenDto';

// src/app/Dto/paged-result.dto.ts
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

@Injectable({
  providedIn: 'root',
})
export class BienesSedeAlmacenService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}BienesSedeAlmacen`;

  constructor(private http: HttpClient) {}

  
  getAll(): Observable<BienesSedeAlmacenDto[]> {
    return this.http.get<BienesSedeAlmacenDto[]>(`${this.Urlbase}`);
  }

  // 🔹 GET: api/BienesSedeAlmacen/{id}
  getById(id: number): Observable<BienesSedeAlmacenDto> {
    return this.http.get<BienesSedeAlmacenDto>(`${this.Urlbase}/${id}`);
  }

  // 🔹 GET: api/BienesSedeAlmacen/almacen/{idAlmacen}
  getByAlmacen(idAlmacen: number): Observable<BienesSedeAlmacenDto[]> {
    return this.http.get<BienesSedeAlmacenDto[]>(`${this.Urlbase}/almacen/${idAlmacen}`);
  }

  // 🔹 POST: api/BienesSedeAlmacen
  create(dto: CreateBienesSedeAlmacenDto): Observable<number> {
    return this.http.post<number>(`${this.Urlbase}`, dto);
  }

  // 🔹 PUT: api/BienesSedeAlmacen/{id}
  // 🔹 PUT: api/BienesSedeAlmacen/{id}
  update(id: number, dto: UpdateBienesSedeAlmacenDto): Observable<string> {
    return this.http.put<string>(`${this.Urlbase}/${id}`, dto, {
      responseType: 'text' as 'json',
    });
  }

  // 🔹 DELETE: api/BienesSedeAlmacen/{id}
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.Urlbase}/${id}`, { responseType: 'text' as 'json' });
  }

  // 🔹 GET: api/BienesSedeAlmacen/paged (con filtros y paginación)
  getPaged(
    searchTerm: string = '',
    idAlmacen: number | null = null,
    fechaInicio: string | null = null,
    fechaFin: string | null = null,
    page: number = 1,
    pageSize: number = 10,
  ): Observable<PagedResult<BienesSedeAlmacenDto>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);

    if (searchTerm) params = params.set('search', searchTerm);
    if (idAlmacen) params = params.set('idAlmacen', idAlmacen);
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);

    return this.http.get<PagedResult<BienesSedeAlmacenDto>>(`${this.Urlbase}/paged`, { params });
  }

  // 🔹 GET: api/BienesSedeAlmacen/pagedConfirmacion (con filtros y paginación)
  getPagedConfirm(
    searchTerm: string = '',
    idAlmacen: number | null = null,
    fechaInicio: string | null = null,
    fechaFin: string | null = null,
    page: number = 1,
    pageSize: number = 10,
  ): Observable<PagedResult<BienesSedeAlmacenDto>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);

    if (searchTerm) params = params.set('search', searchTerm);
    if (idAlmacen) params = params.set('idAlmacen', idAlmacen);
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);

    return this.http.get<PagedResult<BienesSedeAlmacenDto>>(`${this.Urlbase}/pagedConfirmacion`, { params });
  }
}
