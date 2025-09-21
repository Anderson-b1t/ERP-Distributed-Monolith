import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MensajeService } from './eventos.service';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { CombustibleDto } from '../Dto/CombustibleDto';

@Injectable({
  providedIn: 'root'
})
export class CombustibleService {

  ///Variables 
  public BusquedaPor: string = '';
  public NumPagina: number = 1;
  public TamPaginado: number = 5;

  //endpoints
  private endpoint: string = environment.apiURL;
  private Urlbase: string = `${this.endpoint}Combustible`;

  constructor(private http: HttpClient, private mensaje: MensajeService) {}

  // Estados reactivos
  private _loading = new BehaviorSubject<boolean>(false);//privado
  loading$ = this._loading.asObservable();//publico

  private _listPagCombustible= new BehaviorSubject<CombustibleDto[]>([]);
  listPagCombustible$ = this._listPagCombustible.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();


  ////---- Listado paginado COMBUSTIBLE----////
   getRegistrosPaginadosCombustible(
    NumPagina: number,
    TamPaginado: number,
    BusquedaPor: string = ''
  ) {
    this._loading.next(true);
  
    return this.http
      .get<{ registros: CombustibleDto[]; total: number }>(
        `${this.Urlbase}/pagCombustible?page=${NumPagina}&pageSize=${TamPaginado}&searchTerm=${encodeURIComponent(BusquedaPor)}`
      )
      .pipe(
        tap((res) => {
          this._listPagCombustible.next(res.registros ?? []); // siempre array
          this._total.next(res.total ?? 0);
          this._loading.next(false);
  
          if ((res.total ?? 0) === 0) {
            this.mensaje.info('No se encontraron combustibles');
          }
        }),
        catchError((err) => {
          this._loading.next(false);
          this._listPagCombustible.next([]);
          this._total.next(0);
  
          this.mensaje.error('Error al cargar tabla combustible');
          return throwError(() => err);
        })
      );
  }

getSololistadoCombustible(): Observable<CombustibleDto[]> {
  this._loading.next(true);

  return this.http.get<CombustibleDto[]>(`${this.Urlbase}/soloCombustible`).pipe(
    tap((res) => {
      this._listPagCombustible.next(res ?? []);
      this._loading.next(false);

      if (!res || res.length === 0) {
        this.mensaje.info('No se encontraron combustibles');
      }
    }),
    catchError((err) => {
      this._loading.next(false);
      this._listPagCombustible.next([]);
      this.mensaje.error('Error al cargar listado de combustibles');
      return throwError(() => err);
    })
  );
}


}
