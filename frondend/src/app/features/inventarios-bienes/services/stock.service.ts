import { environment } from '@/src/environments/environment';
import { Injectable } from '@angular/core';
import {  StockDto } from '../Dto/StockDto';
import { HttpClient } from '@angular/common/http';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { catchError, tap } from 'rxjs/operators';
import { BehaviorSubject, Observable, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class StockService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}Stock`;

  private _registros = new BehaviorSubject<StockDto[]>([]);
  public _registros$ = this._registros.asObservable();

  constructor(
    private http: HttpClient,
    private mensaje: MensajeService,
  ) {}

// Busca stock por ID de stock (real)
getById(idStock: number) {
  return this.http.get<StockDto>(`${this.Urlbase}/${idStock}`);
}

getByBienId(idBien: number): Observable<StockDto> {
  return this.http.get<StockDto>(`${this.Urlbase}/bien/${idBien}`);
}

createStock(dto: StockDto) {
  return this.http.post<StockDto>(`${this.Urlbase}`, dto).pipe(
    tap((nuevo) => {
      const lista = [...this._registros.getValue(), nuevo];
      this._registros.next(lista);
      this.mensaje.exito('Stock creado correctamente');
    }),
    catchError((err) => {
      this.mensaje.error('Error al crear stock');
      return throwError(() => err);
    })
  );
}



  
  
   // ---------------------- Actualizar Stock ---------------------- //
updateStock(id: number, dto: StockDto) {
  return this.http.put<any>(`${this.Urlbase}/${id}`, dto).pipe(
    tap((actualizado) => {
      const lista = this._registros.getValue().map((b) =>
        b.id_Stock === id ? actualizado : b
      );
      this._registros.next(lista);
      this.mensaje.exito('Stock actualizado correctamente');
    }),
    catchError((err) => {
      this.mensaje.error('Error al actualizar stock');
      return throwError(() => err);
    })
  );
}




}
