import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { StockHistorialDto } from '../Dto/StockHistorialDto';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StockHistorialService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}StockHistorial`;

  constructor(private http: HttpClient) {}

  // ✅ Obtener todo el historial
  getAll(): Observable<StockHistorialDto[]> {
    return this.http.get<StockHistorialDto[]>(this.Urlbase);
  }

  // ✅ Obtener historial por Id
  getById(id: number): Observable<StockHistorialDto> {
    return this.http.get<StockHistorialDto>(`${this.Urlbase}/${id}`);
  }

  // ✅ Crear nuevo historial
  create(dto: Partial<StockHistorialDto>): Observable<number> {
    return this.http.post<number>(this.Urlbase, dto);
  }
}
