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




// ---------- CREAR ----------
  createBienMaquina(dto: RegistroMaquinariaDto) {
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

  // ---------- OBTENER ----------
  // getMaquinariaById(id: number) {
  //   this._loading.next(true);
  //   return this.http.get<RegistroMaquinariaDto>(`${this.Urlbase}/${id}`).pipe(
  //     tap(() => this._loading.next(false)),
  //     catchError((err) => {
  //       this._loading.next(false);
  //       this.mensaje.error('Error al obtener la maquinaria');
  //       return throwError(() => err);
  //     })
  //   );
  // }

  // // ---------- ACTUALIZAR (VERSIÓN FINAL) ----------
  // updateMaquinaria(id: number, dto: RegistroMaquinariaDto) {
  //   const aux = dto.imagen; // guardamos temporalmente el valor original
  //   dto.imagen = null; // valor intermedio

  //   return this.http.put<any>(`${this.Urlbase}/${id}`, dto).pipe(
  //     switchMap(() => {
  //       // ✅ Mensaje general
  //       this.mensaje.exito('Datos de maquinaria actualizados correctamente');

  //       // 1️⃣ Si no se cambió la imagen (ya tiene ruta o no se tocó)
  //       if (!aux || aux.startsWith('/uploads')) {
  //         return of(null);
  //       }

  //       // 2️⃣ Si se eliminó la imagen
  //       if (aux === '' || aux === null) {
  //         const formData = new FormData();
  //         formData.append('accion', 'eliminar');

  //         return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
  //           tap(() => this.mensaje.exito('Imagen eliminada correctamente')),
  //           catchError((err) => {
  //             this.mensaje.error('Error al eliminar imagen');
  //             return throwError(() => err);
  //           })
  //         );
  //       }

  //       // 3️⃣ Si se sube una nueva imagen (base64)
  //       if (aux.startsWith('data:image')) {
  //         try {
  //           const base64 = aux.split(',')[1];
  //           const byteCharacters = atob(base64);
  //           const byteNumbers = new Array(byteCharacters.length);
  //           for (let i = 0; i < byteCharacters.length; i++) {
  //             byteNumbers[i] = byteCharacters.charCodeAt(i);
  //           }
  //           const byteArray = new Uint8Array(byteNumbers);
  //           const file = new File([byteArray], 'foto.png', { type: 'image/png' });

  //           const formData = new FormData();
  //           formData.append('foto', file);

  //           return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
  //             tap(() => this.mensaje.exito('Imagen actualizada correctamente')),
  //             catchError((err) => {
  //               this.mensaje.error('Error al actualizar la imagen');
  //               return throwError(() => err);
  //             })
  //           );
  //         } catch (error) {
  //           this.mensaje.error('Error procesando la nueva imagen');
  //           return throwError(() => error);
  //         }
  //       }

  //       // 4️⃣ Cualquier otro caso: no tocar imagen
  //       return of(null);
  //     }),
  //     catchError((err) => {
  //       console.error('Error en actualización:', err);
  //       this.mensaje.error('Error al actualizar maquinaria');
  //       return throwError(() => err);
  //     })
  //   );
  // }



//   //----creacion de un nuevo bien de tipo maquina---//
// createBienMaquina(dto: RegistroMaquinariaDto) {
//   var aux=dto.imagen
//   dto.imagen="cargando img"
//   return this.http.post<number>(this.Urlbase, dto).pipe(
//     switchMap((id) => {
//       this.mensaje.exito('Bien creado correctamente');
//       console.log('Nuevo ID:', id);

//       // 🔹 Si no hay imagen, terminamos aquí
//       if (!aux) {
//         return of(id); // devolvemos solo el id
//       }

//       try {
//         // 🔹 convertimos base64 a archivo
//         const base64 = aux.split(',')[1];
//         const byteCharacters = atob(base64);
//         const byteNumbers = new Array(byteCharacters.length);
//         for (let i = 0; i < byteCharacters.length; i++) {
//           byteNumbers[i] = byteCharacters.charCodeAt(i);
//         }
//         const byteArray = new Uint8Array(byteNumbers);
//         const file = new File([byteArray], 'foto.png', { type: 'image/png' });

//         const formData = new FormData();
//         formData.append('foto', file);

//         // 🔹 Subimos la foto a API1
//         return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
//           tap((res) => {
//             console.log('Foto subida correctamente', res);
//           }),
//           catchError((err) => {
//             this.mensaje.error('Error al subir la foto');
//             return throwError(() => err);
//           })
//         );
//       } catch (error) {
//         this.mensaje.error('Error procesando la imagen');
//         return throwError(() => error);
//       }
//     }),
//     catchError((err) => {
//       this.mensaje.error('Error al crear bien');
//       return throwError(() => err);
//     })
//   );
// }



//   // ✅ Actualizar maquinaria (mantiene imagen, cambia o elimina)
//   updateMaquinaria(id: number, dto: RegistroMaquinariaDto) {
//     const aux = dto.imagen; // guardamos temporal
//     dto.imagen = 'actualizando img...'; // evita conflictos

//     return this.http.put(`${this.Urlbase}/${id}`, dto).pipe(
//       switchMap(() => {
//         this.mensaje.exito('Datos de maquinaria actualizados correctamente');

//         // 🧩 Caso 1: no se cambió imagen
//         if (aux === undefined || aux === 'actualizando img...') {
//           return of(null);
//         }

//         // 🧹 Caso 2: eliminar imagen
//         if (aux === null || aux === '') {
//           const formData = new FormData();
//           formData.append('accion', 'eliminar');

//           return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
//             tap(() => this.mensaje.exito('Imagen eliminada correctamente')),
//             catchError((err) => {
//               this.mensaje.error('Error al eliminar la imagen');
//               return throwError(() => err);
//             })
//           );
//         }

//         // 🖼️ Caso 3: subir nueva imagen base64
//         if (aux.startsWith('data:image')) {
//           try {
//             const base64 = aux.split(',')[1];
//             const byteCharacters = atob(base64);
//             const byteNumbers = new Array(byteCharacters.length);
//             for (let i = 0; i < byteCharacters.length; i++) {
//               byteNumbers[i] = byteCharacters.charCodeAt(i);
//             }
//             const byteArray = new Uint8Array(byteNumbers);
//             const file = new File([byteArray], 'foto.png', { type: 'image/png' });

//             const formData = new FormData();
//             formData.append('foto', file);

//             return this.http.post(`${this.urlBase2}/upload-photo/${id}`, formData).pipe(
//               tap(() => this.mensaje.exito('Imagen actualizada correctamente')),
//               catchError((err) => {
//                 this.mensaje.error('Error al actualizar la imagen');
//                 return throwError(() => err);
//               })
//             );
//           } catch (error) {
//             this.mensaje.error('Error procesando la nueva imagen');
//             return throwError(() => error);
//           }
//         }

//         // 🚫 Cualquier otro caso
//         return of(null);
//       }),
//       catchError((err) => {
//         this.mensaje.error('Error al actualizar la maquinaria');
//         return throwError(() => err);
//       })
//     );
//   }
updateMaquinaria(id: number, dto: RegistroMaquinariaDto) {
  const imagenTemporal = dto.imagen; // puede ser base64, null o ruta existente

  // ✅ Si la imagen es base64, eliminamos del dto antes de enviar el PUT
  // para que el backend no reciba una cadena gigante.
  const enviarDto = { ...dto };
  if (imagenTemporal && imagenTemporal.startsWith('data:image')) {
    enviarDto.imagen = null; // el backend mantiene la ruta anterior hasta que subamos la nueva
  }

  return this.http.put<any>(`${this.Urlbase}/${id}`, enviarDto).pipe(
    switchMap(() => {
      this.mensaje.exito('Datos de maquinaria actualizados correctamente');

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
      this.mensaje.error('Error al actualizar maquinaria');
      return throwError(() => err);
    })
  );
}

}
