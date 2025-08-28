import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable, BehaviorSubject, throwError, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import { RegistrarBienDto } from 'src/app/features/inventarios-bienes/Dto/RegistroBienDto';
import { SortColumn, SortDirection } from 'src/app/features/inventarios-bienes/components/Tabla/sortable.directive';
import { Subject } from 'rxjs';
import { debounceTime } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class RegistroBienService {

  // Variables de paginación y búsqueda
  public searchTerm: string = '';
  public page: number = 1;
  public pageSize: number = 10;
  public sortColumn: SortColumn = '';
  public sortDirection: SortDirection = '';
  public filtrarStockBajo: boolean = false;

  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}inventarios-bienes`;

  // BehaviorSubjects para tabla y estados
  private _loading = new BehaviorSubject<boolean>(false);
  loading$ = this._loading.asObservable();

  private _registros = new BehaviorSubject<RegistrarBienDto[]>([]);
  registros$ = this._registros.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  private stockBajoSubject = new BehaviorSubject<RegistrarBienDto[]>([]);
  stockBajo$ = this.stockBajoSubject.asObservable();

  constructor(
    private http: HttpClient,
    private mensaje: MensajeService,
  ) {}


  

  // ---------------------- CRUD OPTIMIZADO ---------------------- //

  // Listar todos los registros
  getList(): Observable<RegistrarBienDto[]> {
    return this.http.get<RegistrarBienDto[]>(this.Urlbase).pipe(
      tap((data) => this._registros.next(data)),
      catchError((err) => {
        this.mensaje.error('Error al listar registros');
        return throwError(() => err);
      }),
    );
  }

  // Obtener por ID
  getById(id: number) {
    return this.http.get<RegistrarBienDto>(`${this.Urlbase}/${id}`).pipe(
      catchError((err) => {
        this.mensaje.error('Error al obtener el registro');
        return throwError(() => err);
      }),
    );
  }

  // Crear
  create(data: RegistrarBienDto) {
    return this.http.post<RegistrarBienDto>(this.Urlbase, data).pipe(
      tap((nuevo) => {
        const lista = [nuevo, ...this._registros.getValue()];
        this._registros.next(lista);
        this.mensaje.exito('Registro creado correctamente');
      }),
      catchError((err) => {
        this.mensaje.error('Error al crear el registro');
        return throwError(() => err);
      }),
    );
  }

  // Actualizar
  update(id: number, data: RegistrarBienDto) {
    return this.http.put<RegistrarBienDto>(`${this.Urlbase}/${id}`, data).pipe(
      tap((actualizado) => {
        const lista = this._registros.getValue().map((b) => (b.idBienes === id ? actualizado : b));
        this._registros.next(lista);
        this.mensaje.exito('Registro actualizado correctamente');
      }),
      catchError((err) => {
        this.mensaje.error('Error al actualizar el registro');
        return throwError(() => err);
      }),
    );
  }

  // Eliminar
  delete(id: number) {
    return this.http.delete(`${this.Urlbase}/${id}`).pipe(
      tap(() => {
        const lista = this._registros.getValue().filter((b) => b.idBienes !== id);
        this._registros.next(lista);
        this.mensaje.exito('Registro eliminado correctamente');
      }),
      catchError((err) => {
        this.mensaje.error('Error al eliminar el registro');
        return throwError(() => err);
      }),
    );
  }

  // Actualizar stock
  updateStock(idBien: number, diferencia: number) {
    return this.http.put<void>(`${this.Urlbase}/${idBien}/stock?diferencia=${diferencia}`, {}).pipe(
      tap(() => {
        // Actualiza directamente la cantidad en la tabla
        const lista = this._registros.getValue().map((b) => {
          if (b.idBienes === idBien) {
            return {
              ...b,
              cantidadTotal: b.cantidadTotal + diferencia,
              fecha: new Date().toISOString(),
            };
          }
          return b;
        });
        this._registros.next(lista);
        this.mensaje.exito('Stock actualizado correctamente');

        // Actualizar alertas de stock bajo
        this.getStockBajo();
      }),
      catchError((err) => {
        this.mensaje.error('Error al actualizar el stock');
        return throwError(() => err);
      }),
    );
  }

  // Registrar masivo
  registrarMasivo(archivo: File) {
    const formData = new FormData();
    formData.append('file', archivo);

    return this.http.post<RegistrarBienDto[]>(`${this.Urlbase}/RegistrarMasivo`, formData).pipe(
      tap((nuevos) => {
        const lista = [...nuevos, ...this._registros.getValue()];
        this._registros.next(lista);
        this.mensaje.exito('Archivo subido correctamente');
      }),
      catchError((err) => {
        this.mensaje.error('Error al subir el archivo');
        return throwError(() => err);
      }),
    );
  }

  // Buscar por filtro
  buscarBien(filtro: string) {
    return this.http.get<RegistrarBienDto[]>(`${this.Urlbase}/buscar?filtro=${filtro}`).pipe(
      tap((data) => this._registros.next(data)),
      catchError((err) => {
        this.mensaje.error('Error al buscar el bien');
        return throwError(() => err);
      }),
    );
  }

  // Obtener stock bajo
  getStockBajo(): void {
    this.http
      .get<RegistrarBienDto[]>(`${this.Urlbase}/stock-bajo`)
      .pipe(
        catchError((err) => {
          if (err.status === 404) return of([]);
          this.mensaje.error('Error al obtener bienes con stock bajo');
          return of([]);
        }),
      )
      .subscribe((data) => this.stockBajoSubject.next(data));
  }

  // Registros paginados
  getRegistrosPaginados(
    page: number,
    pageSize: number,
    searchTerm: string = '',
    filtrarStockBajo: boolean = false,
  ) {
    this._loading.next(true);

    return this.http
      .get<{
        registros: RegistrarBienDto[];
        total: number;
      }>(`${this.Urlbase}/paginado?page=${page}&pageSize=${pageSize}&searchTerm=${encodeURIComponent(searchTerm)}&filtrarStockBajo=${filtrarStockBajo}`)
      .pipe(
        tap((res) => {
          this._registros.next(res.registros);
          this._total.next(res.total);
          this._loading.next(false);
        }),
        catchError((err) => {
          this._loading.next(false);
          this.mensaje.error('Error al cargar registros');
          return throwError(() => err);
        }),
      );
  }
}
