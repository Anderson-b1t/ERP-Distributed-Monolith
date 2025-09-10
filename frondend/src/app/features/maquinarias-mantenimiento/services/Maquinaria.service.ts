import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, tap, throwError } from 'rxjs';

import { MensajeService } from './eventos.service';
import { MaquinariaDto } from '../Dto/MaquinariaDto';
import { CreateRecepcionBinesDto, RecepcionBinesDto } from '../Dto/RecepcionBinesDto';

@Injectable({
  providedIn: 'root'
})
export class ServicioMaquinaria {
  ///Variables 
  public BusquedaPor: string = '';
  public  NumPagina: number = 1;
  public TamPaginado: number = 10;
  // public sortColumn: SortColumn = '';
  // public sortDirection: SortDirection = '';
  public filtrarStockBajo: boolean = false;

  //endpoints
  private endpoint: string = environment.apiURL;
  private Urlbase: string = `${this.endpoint}Maquinaria`;//apunta al controaldor
  //private urlBase2 = 'https://localhost:7264/api/Imagenes';

  //constructor
  constructor(private http: HttpClient, private mensaje: MensajeService) {}

  // Estados reactivos
  private _loading = new BehaviorSubject<boolean>(false);//privado
  loading$ = this._loading.asObservable();//publico

  private ListPagMaquina = new BehaviorSubject<MaquinariaDto[]>([]);//envia el ultimo valro
  regMaquina$ = this.ListPagMaquina.asObservable();

  //  public _registros = new BehaviorSubject<RecepcionBinesDto[]>([]);
  // registros$ = this._registros.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  // Listar todos los registros paginado de las maquinas
  getRegistrosPaginadosMaquina(
    NumPagina: number,
    TamPaginado: number,
    BusquedaPor: string = '',
    filtrarStockBajo: boolean = false) {

    this._loading.next(true);

    return this.http
      .get<{ registros: MaquinariaDto[]; total: number }>(
        `${this.Urlbase}/pagMaquinaria?page=${NumPagina}&pageSize=${TamPaginado}&searchTerm=${encodeURIComponent(BusquedaPor)}&filtrarStockBajo=${filtrarStockBajo}`
      )
      .pipe(
        tap((res) => {
          this.ListPagMaquina.next(res.registros);//se carga los elementos
          this._total.next(res.total);//el numero total de elementos
          this._loading.next(false);
        }),
        catchError((err) => {
          this._loading.next(false);
          this.mensaje.error('Error al cargar tabla maquinaria');
          return throwError(() => err);
        })
      );
  }

    // createBienMaquina(dto: CreateRecepcionBinesDto) {
    //   return this.http.post<RecepcionBinesDto>(this.Urlbase, dto).pipe(
    //     tap((nuevo) => {
    //       const lista = [nuevo, ...this._registros.getValue()];
    //       this._registros.next(lista);
    //       this.mensaje.exito('Bien creado correctamente');
    //     }),
    //     catchError((err) => {
    //       this.mensaje.error('Error al crear bien');
    //       return throwError(() => err);
    //     }),
    //   );
    // }

    createBienMaquina(dto: CreateRecepcionBinesDto) {
      return this.http.post<number>(this.Urlbase, dto).pipe(
        tap((id) => {
          this.mensaje.exito('Bien creado correctamente');
          console.log('Nuevo ID:', id);
        }),
        catchError((err) => {
          this.mensaje.error('Error al crear bien');
          return throwError(() => err);
        })
      );
    }

}
