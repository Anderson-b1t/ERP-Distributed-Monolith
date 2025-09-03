import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable, catchError, tap, throwError } from 'rxjs';
import { CategoriaBienDto, CreateCategoriaDto } from 'src/app/features/inventarios-bienes/Dto/CategoriaBienDto';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';

@Injectable({
  providedIn: 'root'   // 👈 esto hace que Angular lo inyecte automáticamente
})
export class CategoriaService {
  private Urlbase = `${environment.apiURL}Categoria`;

  constructor(
    private http: HttpClient,
    private mensaje: MensajeService
  ) {}

  // Listar todas las categorías
  getList(): Observable<CategoriaBienDto[]> {
    return this.http.get<CategoriaBienDto[]>(this.Urlbase).pipe(
      catchError(err => {
        this.mensaje.error('Error al listar categorías');
        return throwError(() => err);
      })
    );
  }

  // Obtener categoría por ID
  getById(id: number): Observable<CategoriaBienDto> {
    return this.http.get<CategoriaBienDto>(`${this.Urlbase}/${id}`).pipe(
      catchError(err => {
        this.mensaje.error('Error al obtener la categoría');
        return throwError(() => err);
      })
    );
  }

  // Crear nueva categoría
 create(categoria: CreateCategoriaDto): Observable<CategoriaBienDto> {
  return this.http.post<CategoriaBienDto>(this.Urlbase, categoria).pipe(
    tap(() => this.mensaje.exito('Categoría creada correctamente')),
    catchError(err => {
      this.mensaje.error('Error al crear la categoría');
      return throwError(() => err);
    })
  );
}

  // Actualizar categoría
  update(id: number, categoria: CategoriaBienDto): Observable<CategoriaBienDto> {
    return this.http.put<CategoriaBienDto>(`${this.Urlbase}/${id}`, categoria).pipe(
      tap(() => this.mensaje.exito('Categoría actualizada correctamente')),
      catchError(err => {
        this.mensaje.error('Error al actualizar la categoría');
        return throwError(() => err);
      })
    );
  }

  // Eliminar categoría
  delete(id: number): Observable<any> {
    return this.http.delete(`${this.Urlbase}/${id}`).pipe(
      tap(() => this.mensaje.exito('Categoría eliminada correctamente')),
      catchError(err => {
        this.mensaje.error('Error al eliminar la categoría');
        return throwError(() => err);
      })
    );
  }
}
