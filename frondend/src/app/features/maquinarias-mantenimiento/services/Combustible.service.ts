import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MensajeService } from './eventos.service';
import { BehaviorSubject, catchError, finalize, Observable, of, switchMap, tap, throwError } from 'rxjs';
import { CombustibleDto, RegistroCombustibleDto } from '../Dto/CombustibleDto';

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
  private urlBase2 = 'https://localhost:7264/api/RecepcionBines';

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
// Obtener una Combustible por su ID
// getCombustibleById(id: number) {
//   this._loading.next(true);

//   return this.http.get<RegistroCombustibleDto>(`${this.Urlbase}/${id}`).pipe(
//     tap((res) => {
//       this._loading.next(false);
//       if (!res) {
//         this.mensaje.info(`No se encontró el combustible con ID ${id}`);
//       }
//     }),
//     catchError((err) => {
//       this._loading.next(false);
//       this.mensaje.error('Error al obtener los datos del combustible');
//       return throwError(() => err);
//     })
//   );

// }

// Obtener un Combustible por su ID
getCombustibleById(id: number) {
  this._loading.next(true);

  return this.http.get<RegistroCombustibleDto>(`${this.Urlbase}/${id}`).pipe(

    tap((res) => {
      this._loading.next(false);
      // ✅ Si llega aquí, es 200 OK
      this.mensaje.exito('Datos cargados correctamente');
    }),

    catchError((err) => {
      this._loading.next(false);

      // ✅ 400 - ID inválido
      if (err.status === 400) {
        this.mensaje.advertencia('El ID proporcionado no es válido');
      }

      // ✅ 404 - No existe
      else if (err.status === 404) {
        this.mensaje.info('No se encontró el combustible solicitado');
      }

      // ✅ Otros errores (500, red, etc.)
      else {
        this.mensaje.error('Error al obtener los datos del combustible');
      }

      return throwError(() => err);
    })
  );
}



deleteCombustibleById(id: number) {
  this._loading.next(true);

  const formData = new FormData();
  formData.append('accion', 'eliminar');

  return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(

    // Encadena el borrado de la maquinaria después de borrar la imagen
    switchMap(() => 
      this.http.delete(`${this.Urlbase}/${id}`)
    ),

    tap(() => {
      // ❗ Solo un mensaje cuando todo terminó bien
      this.mensaje.exito(`El combustible (ID ${id}) y su imagen fueron eliminadas correctamente`);
    }),

    catchError(err => {
      this.mensaje.error('Error al eliminar el combustible o su imagen');
      return throwError(() => err);
    }),

    finalize(() => this._loading.next(false))
  );
}



// ---------- CREAR ----------
  createBienCombustible(dto: RegistroCombustibleDto) {
    const aux = dto.imagen;
    dto.imagen = 'cargando img...'; // valor temporal

    return this.http.post<number>(this.Urlbase, dto).pipe(
      switchMap((id) => {
        this.mensaje.exito('Bien creado correctamente');

        // ✅ Si no hay imagen, terminamos aquí
        if (!aux) return of(id);

        try {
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

          return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
            tap(() => this.mensaje.exito('Imagen subida correctamente')),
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


updateCombustible(id: number, dto: RegistroCombustibleDto) {
  const imagenTemporal = dto.imagen; // puede ser base64, null o ruta existente

  // ✅ Si la imagen es base64, eliminamos del dto antes de enviar el PUT
  // para que el backend no reciba una cadena gigante.
  const enviarDto = { ...dto };
  if (imagenTemporal && imagenTemporal.startsWith('data:image')) {
    enviarDto.imagen = null; // el backend mantiene la ruta anterior hasta que subamos la nueva
  }

  return this.http.put<any>(`${this.Urlbase}/${id}`, enviarDto).pipe(
    switchMap(() => {
      this.mensaje.exito('Datos de Combustible actualizados correctamente');

      // 🧩 Caso 1: No se cambió la imagen → nada más que hacer
      if (!imagenTemporal || imagenTemporal.startsWith('/uploads')) {
        return of(null);
      }

      // 🧹 Caso 2: Se eliminó la imagen (el usuario la limpió)
      if (imagenTemporal === '' || imagenTemporal === null) {
        const formData = new FormData();
        formData.append('accion', 'eliminar');
        return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
          tap(() => this.mensaje.exito('Imagen eliminada correctamente')),
          catchError((err) => {
            this.mensaje.error('Error al eliminar imagen');
            return throwError(() => err);
          })
        );
      }

      // 🖼️ Caso 3: Se subió una nueva imagen base64
      if (imagenTemporal.startsWith('data:image')) {
        try {
          const base64 = imagenTemporal.split(',')[1];
          const byteCharacters = atob(base64);
          const byteNumbers = new Array(byteCharacters.length);
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
          }
          const byteArray = new Uint8Array(byteNumbers);
          const file = new File([byteArray], 'foto.png', { type: 'image/png' });

          const formData = new FormData();
          formData.append('foto', file);

          return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
            tap(() => this.mensaje.exito('Imagen actualizada correctamente')),
            catchError((err) => {
              this.mensaje.error('Error al subir la nueva imagen');
              return throwError(() => err);
            })
          );
        } catch (error) {
          this.mensaje.error('Error procesando la nueva imagen');
          return throwError(() => error);
        }
      }

      // 🚫 Caso por defecto: no tocar imagen
      return of(null);
    }),
    catchError((err) => {
      this.mensaje.error('Error al actualizar Combustible');
      return throwError(() => err);
    })
  );
}

}
