import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable, Subject, catchError, map, tap, throwError } from 'rxjs';
import {
  CategoriaBienDto,
  CreateCategoriaDto,
} from 'src/app/features/inventarios-bienes/Dto/CategoriaBienDto';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';

@Injectable({
  providedIn: 'root', 
})
export class CategoriaService {
  private Urlbase = `${environment.apiURL}Categoria`;

  
  private categoriaRegistradaSource = new Subject<void>();
  categoriaRegistrada$ = this.categoriaRegistradaSource.asObservable();

  constructor(
    private http: HttpClient,
    private mensaje: MensajeService,
  ) {}

  notificarCategoriaRegistrada() {
    console.log('📢 Evento emitido desde MensajeService');
    this.categoriaRegistradaSource.next();
  }

  tieneBienesAsociados(idCategoria: number): Observable<boolean> {
    return this.http.get<boolean>(`${this.Urlbase}/tiene-bienes/${idCategoria}`);
  }

  // Listar todas las categorías
  getList(): Observable<CategoriaBienDto[]> {
    return this.http.get<CategoriaBienDto[]>(this.Urlbase).pipe(
      catchError((err) => {
        this.mensaje.error('Error al listar categorías');
        return throwError(() => err);
      }),
    );
  }

  // Obtener categoría por ID
  getById(id: number): Observable<CategoriaBienDto> {
    return this.http.get<CategoriaBienDto>(`${this.Urlbase}/${id}`).pipe(
      catchError((err) => {
        this.mensaje.error('Error al obtener la categoría');
        return throwError(() => err);
      }),
    );
  }

  // Crear nueva categoría
    create(categoria: CreateCategoriaDto): Observable<CategoriaBienDto> {
    return this.http.post<CategoriaBienDto>(this.Urlbase, categoria).pipe(
      tap(() => this.mensaje.exito('Categoría creada correctamente')),
      catchError((err) => {
        this.mensaje.error('Error al crear la categoría');
        return throwError(() => err);
      }),
    );
  }


  // Actualizar categoría
  update(id: number, categoria: CategoriaBienDto): Observable<CategoriaBienDto> {
    return this.http.put<CategoriaBienDto>(`${this.Urlbase}/${id}`, categoria).pipe(
      tap(() => this.mensaje.exito('Categoría actualizada correctamente')),
      catchError((err) => {
        this.mensaje.error('Error al actualizar la categoría');
        return throwError(() => err);
      }),
    );
  }

  // Eliminar categoría
  delete(id: number): Observable<any> {
    return this.http.delete(`${this.Urlbase}/${id}`).pipe(
      tap(() => this.mensaje.exito('Categoría eliminada correctamente')),
      catchError((err) => {
        const msg = err.error?.message || err.message || 'Error desconocido';
        this.mensaje.error(`Error al eliminar categoría: ${msg}`);
        return throwError(() => err);
      }),
    );
  }








  //////////////////////////
// Listar todas las categorías
getLista(): Observable<CategoriaBienDto[]> {
  return this.http.get<any[]>(this.Urlbase).pipe(
    // 👇 Normalizamos la respuesta
    // el backend manda id_Categoria / id_TipoBien
    // pero el frontend usa idCategoria / Id_tipoBien
    tap((raw) => console.log('📥 Categorías crudas desde API:', raw)),
    map((data) =>
      data.map((c: any) => ({
        idCategoria: c.id_Categoria,
        nombre: c.nombre,
        descripcion: c.descripcion,
        Id_tipoBien: c.id_TipoBien,
      }))
    ),
    catchError((err) => {
      this.mensaje.error('Error al listar categorías');
      return throwError(() => err);
    }),
  );
}

// Obtener categoría por ID
getByIds(id: number): Observable<CategoriaBienDto> {
  return this.http.get<any>(`${this.Urlbase}/${id}`).pipe(
    map((c: any) => ({
      idCategoria: c.id_Categoria,
      nombre: c.nombre,
      descripcion: c.descripcion,
      Id_tipoBien: c.id_TipoBien,
    })),
    catchError((err) => {
      this.mensaje.error('Error al obtener la categoría');
      return throwError(() => err);
    }),
  );
}



}
