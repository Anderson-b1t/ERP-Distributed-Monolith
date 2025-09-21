// recepcion-event.service.ts
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RecepcionEventService {
  private _recepcionConfirmada = new Subject<number>();
  recepcionConfirmada$ = this._recepcionConfirmada.asObservable();

  private _CargarStockBajo = new Subject<number>();
  CargarStockBajo$ = this._CargarStockBajo.asObservable();


   private _cargarPedido = new Subject<number>();
  CargarPedido$ = this._cargarPedido.asObservable();

  emitirRecepcion(idRecepcion: number) {
    this._recepcionConfirmada.next(idRecepcion);
  }

  emitirStockBajo(idAlmacen: number) {
    this._CargarStockBajo.next(idAlmacen);
  }

    emitirPedido(id: number) {
    this._cargarPedido.next(id);
  }
}
