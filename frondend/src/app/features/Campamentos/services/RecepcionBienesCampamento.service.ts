// recepcion-bienes-campamento.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@/src/environments/environment';
import { Observable } from 'rxjs';
import { ConfirmarRecepcion, RecepcionBienesCampamento } from '../Dto/RecepcionBienesCampamentoDto';


@Injectable({
  providedIn: 'root'
})
export class RecepcionBienesCampamentoService {
  private urlBase = `${environment.apiURL}RecepcionBienesCampamento`;

  constructor(private http: HttpClient) {}

  
  getPendientes(idAlmacen: number): Observable<RecepcionBienesCampamento[]> {
    return this.http.get<RecepcionBienesCampamento[]>(`${this.urlBase}/pendientes/${idAlmacen}`);
  }

  confirmarRecepcion(dto: ConfirmarRecepcion): Observable<{ success: boolean; message: string }> {
    return this.http.post<{ success: boolean; message: string }>(`${this.urlBase}/confirmar`, dto);
  }
}
