import { environment } from '@/src/environments/environment';
import { Injectable } from '@angular/core';
import { TipoBienDto } from '../Dto/TipoBienDto';
import { BehaviorSubject, catchError, Observable, throwError } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { MensajeService } from './eventos.service';

@Injectable({
  providedIn: 'root'
})
export class TipoBienService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}TipoBien`;

 
    public _registros = new BehaviorSubject<TipoBienDto[]>([]);
    registros$ = this._registros.asObservable();

  constructor(
    private http: HttpClient,
    private mensaje: MensajeService,
  ) {}

 // Listar todas los tiposbien
  getList(): Observable<TipoBienDto[]> {
    return this.http.get<TipoBienDto[]>(this.Urlbase).pipe(
      catchError(err => {
        this.mensaje.error('Error al listar categorías');
        return throwError(() => err);
      })
    );
  }



}
