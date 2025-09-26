import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@/src/environments/environment';
import { ControlStockCategoriaDto, CreateControlStockCategoriaDto, UpdateControlStockCategoriaDto } from '../Dto/ControlStockCategoriaDto';

@Injectable({
  providedIn: 'root'
})
export class ControlStockCategoriaService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}ControlStockCategoria`;

  constructor(private http: HttpClient) {}

  // GET: Obtener todas las configuraciones
  getAll(): Observable<ControlStockCategoriaDto[]> {
    return this.http.get<ControlStockCategoriaDto[]>(this.Urlbase);
  }

  // GET: Obtener por ID
  getById(id: number): Observable<ControlStockCategoriaDto> {
    return this.http.get<ControlStockCategoriaDto>(`${this.Urlbase}/${id}`);
  }

  // POST: Crear nueva configuración
  create(dto: CreateControlStockCategoriaDto): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(this.Urlbase, dto);
  }

  // PUT: Actualizar configuración existente
  update(id: number, dto: UpdateControlStockCategoriaDto): Observable<void> {
    return this.http.put<void>(`${this.Urlbase}/${id}`, dto);
  }

  // DELETE: Eliminar configuración
  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.Urlbase}/${id}`);
  }
  // service/controlStockCategoria.service.ts
getUltimaPorAlmacen(idAlmacen: number): Observable<ControlStockCategoriaDto | null> {
  return this.http.get<ControlStockCategoriaDto | null>(`${this.Urlbase}/ultima/${idAlmacen}`);
}

}
