import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, of, switchMap, tap, throwError } from 'rxjs';

import { MensajeService } from './eventos.service';
import { MaquinariaDto, RegistroMaquinariaDto } from '../Dto/MaquinariaDto';


@Injectable({
  providedIn: 'root'
})
export class ServicioMaquinaria {
  ///Variables 
  public BusquedaPor: string = '';
  public NumPagina: number = 1;
  public TamPaginado: number = 5;
  // public sortColumn: SortColumn = '';
  // public sortDirection: SortDirection = '';
  //public filtrarStockBajo: boolean = false;

  //endpoints
  private endpoint: string = environment.apiURL;
  private Urlbase: string = `${this.endpoint}Maquinaria`;
  private urlBase2 = 'https://localhost:7264/api/RecepcionBines';


  //constructor
  constructor(private http: HttpClient, private mensaje: MensajeService) {}

  // Estados reactivos
  private _loading = new BehaviorSubject<boolean>(false);//privado
  loading$ = this._loading.asObservable();//publico

  private ListPagMaquina = new BehaviorSubject<MaquinariaDto[]>([]);//envia el ultimo valro
  regMaquina$ = this.ListPagMaquina.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  //para la busqueda
  private _busquedaPor = new BehaviorSubject<string>('');
  busquedaPor$ = this._busquedaPor.asObservable();

  setBusquedaPor(term: string) {
    this._busquedaPor.next(term);
  }

  // Listar todos los registros paginado de las maquinas
 getRegistrosPaginadosMaquina(
  NumPagina: number,
  TamPaginado: number,
  BusquedaPor: string
) {
  this._loading.next(true);

  return this.http
    .get<{ registros: MaquinariaDto[]; total: number }>(
      `${this.Urlbase}/pagMaquinaria?page=${NumPagina}&pageSize=${TamPaginado}&searchTerm=${encodeURIComponent(BusquedaPor)}`
    )
    .pipe(
      tap((res) => {
        this.ListPagMaquina.next(res.registros ?? []); // siempre array
        this._total.next(res.total ?? 0);
        this._loading.next(false);

        if ((res.total ?? 0) === 0) {
          this.mensaje.info('No se encontraron maquinarias');
        }
      }),
      catchError((err) => {
        this._loading.next(false);
        this.ListPagMaquina.next([]);
        this._total.next(0);

        this.mensaje.error('Error al cargar tabla maquinaria');
        return throwError(() => err);
      })
    );
}

  //----creacion de un nuevo bien de tipo maquina---//
createBienMaquina(dto: RegistroMaquinariaDto) {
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


// Obtener una maquinaria por su ID
getMaquinariaById(id: number) {
  this._loading.next(true);

  return this.http.get<RegistroMaquinariaDto>(`${this.Urlbase}/${id}`).pipe(
    tap((res) => {
      this._loading.next(false);
      if (!res) {
        this.mensaje.info(`No se encontró la maquinaria con ID ${id}`);
      }
    }),
    catchError((err) => {
      this._loading.next(false);
      this.mensaje.error('Error al obtener los datos de la maquinaria');
      return throwError(() => err);
    })
  );
}
// ✅ Actualizar maquinaria existente
updateMaquinaria(id: number, dto: RegistroMaquinariaDto) {
  return this.http.put(`${this.Urlbase}/${id}`, dto).pipe(
    tap(() => this.mensaje.exito('Maquinaria actualizada correctamente')),
    catchError((err) => {
      this.mensaje.error('Error al actualizar la maquinaria');
      return throwError(() => err);
    })
  );
}

}
