import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MensajeService } from './eventos.service';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { RepuestoInsumoDto } from '../Dto/RepuestoInsumoDto';

@Injectable({
  providedIn: 'root'
})
export class RepuestoInsumoService {

  ///Variables 
  public BusquedaPor: string = '';
  public NumPagina: number = 1;
  public TamPaginado: number = 5;

  //endpoints
  private endpoint: string = environment.apiURL;
  private Urlbase: string = `${this.endpoint}RepuestoInsumo`;

  constructor(private http: HttpClient, private mensaje: MensajeService) {}

  // Estados reactivos
  private _loading = new BehaviorSubject<boolean>(false);//observable privado, usa next
  loading$ = this._loading.asObservable();//solo lectura, mediante este valor se puede suscribirse

  private _listPagRepuestoInsumo= new BehaviorSubject<RepuestoInsumoDto[]>([]);
 listPagRepuestoInsumo$ = this._listPagRepuestoInsumo.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  getRegistrosPaginadosRepuestoInsumo(
    NumPagina: number,
    TamPaginado: number,
    BusquedaPor: string = ''
  ) {
    this._loading.next(true);
  
    return this.http
      .get<{ registros: RepuestoInsumoDto[]; total: number }>(
        `${this.Urlbase}/pagRepuestoInsumo?page=${NumPagina}&pageSize=${TamPaginado}&searchTerm=${encodeURIComponent(BusquedaPor)}`
      )
      .pipe(
        tap((res) => {
          this._listPagRepuestoInsumo.next(res.registros ?? []); // siempre array
          this._total.next(res.total ?? 0);
          this._loading.next(false);
  
          if ((res.total ?? 0) === 0) {
            this.mensaje.info('No se encontraron Repuestos e Insumos');
          }
        }),
        catchError((err) => {
          this._loading.next(false);
          this._listPagRepuestoInsumo.next([]);
          this._total.next(0);
  
          this.mensaje.error('Error al cargar tabla Repuestos e Insumos');
          return throwError(() => err);
        })
      );
  }

  getSololistadoRepuestos(): Observable<RepuestoInsumoDto[]> {
    this._loading.next(true);
  
    return this.http.get<RepuestoInsumoDto[]>(`${this.Urlbase}`).pipe(
      tap((res) => {
        this._listPagRepuestoInsumo.next(res ?? []);
        this._loading.next(false);
  
        if (!res || res.length === 0) {
          this.mensaje.info('No se encontraron repuestos');
        }
      }),
      catchError((err) => {
        this._loading.next(false);
        this._listPagRepuestoInsumo.next([]);
        this.mensaje.error('Error al cargar listado de repuestos');
        return throwError(() => err);
      })
    );
  }


  
}
