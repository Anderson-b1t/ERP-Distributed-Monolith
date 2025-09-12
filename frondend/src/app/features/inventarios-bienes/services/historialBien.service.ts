import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { BehaviorSubject, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { HistorialBienDto } from 'src/app/features/inventarios-bienes/Dto/HistorialBienDto';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';

@Injectable({
  providedIn: 'root',
})
export class HistorialBienService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}HistorialBienes`;
private urlBase2 = 'https://localhost:7264/uploadsBien/ImagenBien/';

  // 📌 Estado de tabla
  public searchTerm: string = '';
  public page: number = 1;
 public pageSize: number = 20; // máximo 20 por página
  public filtroOperacion: string = '';
  public fechaInicio: string = '';
  public fechaFin: string = '';

  private _loading = new BehaviorSubject<boolean>(false);
  loading$ = this._loading.asObservable();

  private _historial = new BehaviorSubject<HistorialBienDto[]>([]);
  historial$ = this._historial.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  public uploadFotoBase = `${this.endpoint}uploadsBien/ImagenBien`;


  constructor(private http: HttpClient, private mensaje: MensajeService) {}

  // 🔹 Listado simple (sin paginado)
  getList() {
    return this.http.get<HistorialBienDto[]>(this.Urlbase).pipe(
      tap((data) => this._historial.next(data)),
      catchError((err) => {
        this.mensaje.error('Error al listar historial');
        return throwError(() => err);
      })
    );
  }

  // 🔹 Paginado + filtros
getHistorialPaginado() {
  this._loading.next(true);

  const params = new URLSearchParams();
  params.set('page', this.page.toString());
  params.set('pageSize', this.pageSize.toString());

  if (this.searchTerm) params.set('searchTerm', this.searchTerm);
  if (this.filtroOperacion) params.set('operacion', this.filtroOperacion);
  if (this.fechaInicio) params.set('fechaInicio', this.fechaInicio);
  if (this.fechaFin) params.set('fechaFin', this.fechaFin);

  const url = `${this.Urlbase}/paginado?${params.toString()}`;

  return this.http
    .get<{ registros: HistorialBienDto[]; total: number }>(url)
    .pipe(
      tap((res) => {
        this._historial.next(res.registros);
        this._total.next(res.total);
        this._loading.next(false);
      }),
      catchError((err) => {
        this._loading.next(false);
        this.mensaje.error('Error al cargar historial');
        return throwError(() => err);
      })
    );
}


   getImagenCompleta(nombreImagen: string | null): string | null {
    return nombreImagen ? `${this.urlBase2}${nombreImagen}` : null;
  }


  
}
