import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '@/src/environments/environment';
import { Observable } from 'rxjs';
import { PedidosBienesDto } from '../Dto/pedido';



@Injectable({
  providedIn: 'root'
})
export class PedidosBienesService {
  private urlBase = `${environment.apiURL}PedidosBienes`; // Ajusta la URL según tu API

  constructor(private http: HttpClient) {}

  // Obtener todos los pedidos
  getPedidosBienes(): Observable<PedidosBienesDto[]> {
    return this.http.get<PedidosBienesDto[]>(this.urlBase);
  }

  getPedidosPendientes(): Observable<PedidosBienesDto[]> {
  return this.http.get<PedidosBienesDto[]>(`${this.urlBase}?estado=Pendiente`);
}

  // Obtener un pedido por Id
  getPedidoBien(id: number): Observable<PedidosBienesDto> {
    return this.http.get<PedidosBienesDto>(`${this.urlBase}/${id}`);
  }

  // Crear un nuevo pedido
  crearPedidoBien(pedido: Partial<PedidosBienesDto>): Observable<number> {
    // Partial permite no enviar campos generados por el backend
    return this.http.post<number>(this.urlBase, pedido);
  }

  // Actualizar un pedido
  actualizarPedidoBien(id: number, pedido: Partial<PedidosBienesDto>): Observable<void> {
    return this.http.put<void>(`${this.urlBase}/${id}`, pedido);
  }

  // Eliminar un pedido
  eliminarPedidoBien(id: number): Observable<void> {
    return this.http.delete<void>(`${this.urlBase}/${id}`);
  }
}
