import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, of, switchMap, tap, throwError } from 'rxjs';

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
  private urlBase2 = 'https://localhost:7264/api/RecepcionBines';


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
    BusquedaPor: string = '') {
    this._loading.next(true);

    return this.http
      .get<{ registros: MaquinariaDto[]; total: number }>(
        `${this.Urlbase}/pagMaquinaria?page=${NumPagina}&pageSize=${TamPaginado}&searchTerm=${encodeURIComponent(BusquedaPor)}`
      )
      .pipe(
        tap((res) => {
          this.ListPagMaquina.next(res.registros);//se carga los elementos
          this._total.next(res.total);//el numero total de elementos
          this._loading.next(false);

          // Mostrar mensaje solo si no hay resultados
          if (res.total === 0) {
            this.mensaje.info('No se encontraron maquinarias');
            this.ListPagMaquina.next([]);
          }

        }),
        catchError((err) => {
        this._loading.next(false);
        
        // En caso de error, limpiar la tabla
        this.ListPagMaquina.next([]);
        this._total.next(0);
        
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

    // createBienMaquina(dto: CreateRecepcionBinesDto) {

    //   return this.http.post<number>(this.Urlbase, dto).pipe(
    //     tap((id) => {
    //       this.mensaje.exito('Bien creado correctamente');
    //       console.log('Nuevo ID:', id);
    //     }),
    //     catchError((err) => {
    //       this.mensaje.error('Error al crear bien');
    //       return throwError(() => err);
    //     })
    //   );

    //   //añadimos 


    // }
createBienMaquina(dto: CreateRecepcionBinesDto) {
  var aux=dto.imagen
  dto.imagen="cargando img"
  return this.http.post<number>(this.Urlbase, dto).pipe(
    switchMap((id) => {
      this.mensaje.exito('Bien creado correctamente');
      console.log('Nuevo ID:', id);

      // 🔹 Si no hay imagen, terminamos aquí
      if (!aux) {
        return of(id); // devolvemos solo el id
      }

      try {
        // 🔹 convertimos base64 a archivo
        const base64 = aux.split(',')[1];
        const byteCharacters = atob(base64);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const file = new File([byteArray], 'foto.png', { type: 'image/png' });

        const formData = new FormData();
        formData.append('foto', file);

        // 🔹 Subimos la foto a API1
        return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
          tap((res) => {
            console.log('Foto subida correctamente', res);
          }),
          catchError((err) => {
            this.mensaje.error('Error al subir la foto');
            return throwError(() => err);
          })
        );
      } catch (error) {
        this.mensaje.error('Error procesando la imagen');
        return throwError(() => error);
      }
    }),
    catchError((err) => {
      this.mensaje.error('Error al crear bien');
      return throwError(() => err);
    })
  );
}


}
