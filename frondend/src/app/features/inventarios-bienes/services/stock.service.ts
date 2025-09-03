import { environment } from '@/src/environments/environment';
import { Injectable } from '@angular/core';
import { CreateStockDto, StockDto, UpdateStockDto } from '../Dto/StockDto';
import { HttpClient } from '@angular/common/http';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { catchError, tap } from 'rxjs/operators';
import { BehaviorSubject, throwError } from 'rxjs';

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

  
  
    // ---------------------- Actualizar Stock ---------------------- //
    updateStock(id: number, cantidad: number) {
       return this.http.put<any>(`${this.Urlbase}/${id}`, { cantidad }).pipe(
        tap((actualizado) => {
          const lista = this._registros.getValue().map((b) => (b.id_Bienes === id ? actualizado : b));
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
