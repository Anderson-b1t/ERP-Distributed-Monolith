import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable, catchError, throwError } from 'rxjs';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { CategoriaBienDto } from 'src/app/features/inventarios-bienes/Dto/CategoriaBienDto';

@Injectable({
  providedIn: 'root',
})
export class AlmacenService {
  private http = inject(HttpClient);
  private mensaje = inject(MensajeService);

  private endpoint: string = environment.apiURL;

  // Endpoints del backend
  private UrlbaseBienes: string = `${this.endpoint}RegistrarBien`;
  private UrlbaseCategorias: string = `${this.endpoint}Categoria`;

  // Listar todos los bienes
  getListRegistrosBien(): Observable<RegistrarBienDto[]> {
    return this.http.get<RegistrarBienDto[]>(this.UrlbaseBienes).pipe(
      catchError((err) => {
        this.mensaje.error('Error al listar registros');
        return throwError(() => err);
      })
    );
  }

  // Listar todas las categorías
  getListCategorias(): Observable<CategoriaBienDto[]> {
    return this.http.get<CategoriaBienDto[]>(this.UrlbaseCategorias).pipe(
      catchError((err) => {
        this.mensaje.error('Error al listar categorías');
        return throwError(() => err);
      })
    );
  }
}
