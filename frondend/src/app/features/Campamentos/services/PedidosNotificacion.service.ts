import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '@/src/environments/environment';
import { PedidosBienesDto } from '../Dto/pedido';



@Injectable({ providedIn: 'root' })
export class PedidosNotificacionService {
  private pedidosSubject = new BehaviorSubject<PedidosBienesDto[]>([]);
  pedidos$ = this.pedidosSubject.asObservable();

  private urlBase = `${environment.apiURL}PedidosBienes`;

  constructor(private http: HttpClient) {}

cargarPedidos(idAlmacen: number): Observable<PedidosBienesDto[]> {
  return this.http.get<PedidosBienesDto[]>(`${this.urlBase}/pendientes/${idAlmacen}`).pipe(
    tap(p => this.pedidosSubject.next(p))
  );
}




actualizarEstado(
  idPedido: number,
  estado: 'Confirmado' | 'Rechazado',
  cantidadAprobada?: number,
  observacion?: string
) {
  // Si es rechazado, la cantidad aprobada siempre será 0
  if (estado === 'Rechazado') {
    cantidadAprobada = 0;
  }

  return this.http.put(`${this.urlBase}/${idPedido}`, { 
    idPedido, 
    estado, 
    cantidadAprobada,
    observacion,
    leido: true,
    fechaRespuesta: new Date().toISOString()
  }).pipe(
    tap(() => {
      // 👉 Al confirmar o rechazar, sacamos el pedido de la bandeja
      const pedidos = this.pedidosSubject.value.filter(p => p.idPedido !== idPedido);
      this.pedidosSubject.next(pedidos);
    })
  );
}


getPedidosPendientes(idAlmacen: number) {
  return this.http.get<PedidosBienesDto[]>(`${this.urlBase}/pendientes/${idAlmacen}`);
}




marcarLeido(idPedido: number) {
  return this.http.put(`${this.urlBase}/${idPedido}/leido`, { leido: true })
    .pipe(
      tap(() => {
        const pedidos = this.pedidosSubject.value.map(p =>
          p.idPedido === idPedido ? { ...p, leido: true } : p
        );
        this.pedidosSubject.next(pedidos);
      })
    );
}
marcarTodosLeidos(ids: number[]) {
  return this.http.put(`${this.urlBase}/marcar-todos-leidos`, ids).pipe(
    tap(() => {
      const pedidos = this.pedidosSubject.value.map(p =>
        ids.includes(p.idPedido) ? { ...p, leido: true } : p
      );
      this.pedidosSubject.next(pedidos);
    })
  );
}


}
