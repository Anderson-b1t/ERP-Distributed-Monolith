    import { Injectable } from '@angular/core';
    import { HttpClient } from '@angular/common/http';
    import { environment } from 'src/environments/environment';
    import { BehaviorSubject, throwError } from 'rxjs';
    import { catchError, tap } from 'rxjs/operators';
    import { HistorialBienDto } from 'src/app/features/inventarios-bienes/Dto/HistorialBienDto';
    import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';

    @Injectable({
    providedIn: 'root',
    })
    export class HistorialBienService {
    private endpoint = environment.apiURL;
    private Urlbase = `${this.endpoint}HistorialBien`;

    // 📌 Estado de tabla
    public searchTerm: string = '';
    public page: number = 1;
    public pageSize: number = 10;
    public filtroOperacion: string = '';
    public fechaInicio: string = '';
    public fechaFin: string = '';

    private _loading = new BehaviorSubject<boolean>(false);
    loading$ = this._loading.asObservable();

    private _historial = new BehaviorSubject<HistorialBienDto[]>([]);
    historial$ = this._historial.asObservable();

    private _total = new BehaviorSubject<number>(0);
    total$ = this._total.asObservable();

    constructor(private http: HttpClient, private mensaje: MensajeService) {}

    // 🔹 Listado completo (sin paginar, opcional)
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
  // 🔹 Paginado + filtros (se conecta al [HttpGet("paginado")] del backend)
  getHistorialPaginado() {
    this._loading.next(true);

    const params = new URLSearchParams({
      page: this.page.toString(),
      pageSize: this.pageSize.toString(),
      searchTerm: this.searchTerm,
      operacion: this.filtroOperacion,
      fechaInicio: this.fechaInicio,
      fechaFin: this.fechaFin,
    });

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
}