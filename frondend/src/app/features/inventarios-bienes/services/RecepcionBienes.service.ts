import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment';
import { Observable, BehaviorSubject, throwError, of, Subject } from 'rxjs';
import { tap, catchError, map, switchMap } from 'rxjs/operators';
import { MensajeService } from 'src/app/features/inventarios-bienes/services/eventos.service';
import {
  RecepcionBinesDto,
  CreateRecepcionBinesDto,
  UpdateRecepcionBinesDto,
} from 'src/app/features/inventarios-bienes/Dto/RecepcionBinesDto';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';
import { AuthService } from '../../Aut/services/Auth.service';


export interface Lote {
  idLote: string;
  nombre: string;
}


@Injectable({
  providedIn: 'root',
})
export class RecepcionBienesService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}RecepcionBines`;
  private urlBase2 = 'https://localhost:7264/uploadsBien/ImagenBien/';


  // BehaviorSubjects para manejo de tabla y estados
  public _loading = new BehaviorSubject<boolean>(false);
  loading$ = this._loading.asObservable();

  public _registros = new BehaviorSubject<RecepcionBinesDto[]>([]);
  registros$ = this._registros.asObservable();

  public _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  public stockBajoSubject = new BehaviorSubject<RecepcionBinesDto[]>([]);
  stockBajo$ = this.stockBajoSubject.asObservable();

  public refrescarTabla$ = new BehaviorSubject<void>(undefined);

  private _refrescarTabla = new Subject<void>();
  refrescarTa$ = this._refrescarTabla.asObservable();


private lotesSubject = new BehaviorSubject<string[]>([]);
lotes$ = this.lotesSubject.asObservable();

public lotesDisponibles$ = new BehaviorSubject<Lote[]>([]);

private _nuevoLote = new Subject<Lote>();
nuevoLote$ = this._nuevoLote.asObservable();

  // Variables de paginación y filtros
  page: number = 1;
  pageSize: number = 5;
  searchTerm: string = '';
  filtrarStockBajo: boolean = false;
  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;
  imagen: string | null = null;

  sortColumn: string = '';
  sortDirection: string = '';

  constructor(
    private http: HttpClient,
    private mensaje: MensajeService,
      private authService: AuthService
  ) {}


  getLotes(): Observable<string[]> {
  return this.http.get<string[]>(`${this.Urlbase}/lotes`);
}

 

emitirNuevoLote(lote: Lote) {
  this._nuevoLote.next(lote);
  // También agregamos al listado de lotes disponibles
  const actuales = this.lotesDisponibles$.getValue();
  this.lotesDisponibles$.next([...actuales, lote]);
}


agregarLote(lote: Lote) {
  const actuales = this.lotesDisponibles$.getValue();
  this.lotesDisponibles$.next([...actuales, lote]);
}


cargarLotesDisponibles() {
  this.getLotes().subscribe({
    next: (lotes) => {
      const lotesObj: Lote[] = lotes.map((idLote) => {
        // Buscar si ya tenemos el nombre del archivo asociado
        const nombreArchivo = this.lotesDisponibles$.getValue().find(l => l.idLote === idLote)?.nombre;
        return {
          idLote,
          nombre: nombreArchivo || `Lote ${idLote.substring(0, 8)}`, // mostrar algo legible si no hay nombre
        };
      });
      this.lotesDisponibles$.next(lotesObj);
    },
    error: (err) => console.error('Error al cargar lotes:', err),
  });
}


  emitirRecarga() {
    this.refrescarTabla$.next();
  }

  dispararRefresco() {
    this._refrescarTabla.next();
  }

  getImagenCompleta(nombreImagen: string | null): string | null {
    return nombreImagen ? `${this.urlBase2}${nombreImagen}` : null;
  }

  ////busqueda back
  getImagenPorCodigo(codigo: string): Observable<string> {
    console.log('🔎 buscando en backend con codigo:', codigo);
    return this.http.get(`${this.Urlbase}/imagen/${encodeURIComponent(codigo)}`, {
      responseType: 'text',
    });
  }

  ///busqueda google
  buscarImagenGoogle(query: string): Observable<string> {
    console.log('🌍 buscando en Google con query:', query);
    return this.http
      .get<{
        url: string;
      }>(`${this.Urlbase}/buscar-imagen-google?query=${encodeURIComponent(query)}`)
      .pipe(map((r) => r.url));
  }

  ////busqueda datos completos gogle
   buscarGoogle(query: string): Observable<RecepcionBinesDto> {
    return this.http.get<RecepcionBinesDto>(`${this.Urlbase}/buscar-google`, {
      params: { query }
    });
  }

  // ---------------------- CRUD ---------------------- //
  getAll(): Observable<RecepcionBinesDto[]> {
    return this.http.get<RecepcionBinesDto[]>(this.Urlbase).pipe(
      tap((data) => this._registros.next(data)),
      catchError((err) => {
        this.mensaje.error('Error al listar bienes');
        return throwError(() => err);
      }),
    );
  }

  getById(id: number): Observable<RecepcionBinesDto> {
    return this.http.get<RecepcionBinesDto>(`${this.Urlbase}/${id}`).pipe(
      catchError((err) => {
        this.mensaje.error('Error al obtener bien');
        return throwError(() => err);
      }),
    );
  }

  create(dto: CreateRecepcionBinesDto) {
    return this.http.post<RecepcionBinesDto>(this.Urlbase, dto).pipe(
      tap((nuevo) => {
        const lista = [nuevo, ...this._registros.getValue()];
        this._registros.next(lista);

        this.mensaje.exito('Bien creado correctamente');
      }),
      catchError((err) => {
        this.mensaje.error('Error al crear bien');
        return throwError(() => err);
      }),
    );
  }

  update(
    id: number,
    dto: UpdateRecepcionBinesDto,
    query: { idCategoria: number; idAlmacen: number },
  ) {
    const params = new HttpParams()
      .set('idCategoria', query.idCategoria)
      .set('idAlmacen', query.idAlmacen);

    return this.http.put<RecepcionBinesDto>(`${this.Urlbase}/${id}`, dto, { params }).pipe(
      tap((actualizado) => {
        const lista = this._registros.getValue().map((b) => (b.id_Bienes === id ? actualizado : b));
        this._registros.next(lista);
        this.mensaje.exito('Bien actualizado correctamente');
      }),
      catchError((err) => {
        this.mensaje.error('Error al actualizar bien');
        return throwError(() => err);
      }),
    );
  }

  uploadFoto(idBienes: number, file: File) {
    const formData = new FormData();
    formData.append('foto', file);

    return this.http
      .post<{ url: string }>(`${this.Urlbase}/upload-photo/${idBienes}`, formData)
      .pipe(
        map((response: any) => response.url), // URL devuelta por backend
      );
  }

  guardarImagenDesdeUrl(idBienes: number, url: string): Observable<string> {
    return this.http
      .post<{
        url: string;
      }>(`${this.Urlbase}/upload-photo-from-url/${idBienes}`, JSON.stringify(url), {
        headers: { 'Content-Type': 'application/json' },
      })
      .pipe(map((r) => r.url));
  }


  guardarImagenUrl(idBienes: number, url: string): Observable<string> {
  return this.http
    .post<{ url: string }>(
      `${this.Urlbase}/upload-photo-from-url/${idBienes}`,
      { url }, // enviar como objeto
      { headers: { 'Content-Type': 'application/json' } }
    )
    .pipe(map(r => r.url));
}


  delete(id: number) {
    return this.http.delete(`${this.Urlbase}/${id}`).pipe(
      tap(() => {
        const lista = this._registros.getValue().filter((b) => b.id_Bienes !== id);
        this._registros.next(lista);

        //  recalcula el total y vuelve a pedir datos paginados
        this._total.next(this._registros.getValue().length);
        this.getRegistrosPaginados().subscribe();

        this.mensaje.exito('Bien eliminado correctamente ✅');
      }),
      catchError((err) => {
        this.mensaje.error('No se pudo eliminar ❌');
        return throwError(() => err);
      }),
    );
  }

  deleteMultiple(ids: number[]) {
    return this.http.delete(`${this.Urlbase}/multiple`, { body: ids }).pipe(
      tap(() => {
        //  Quitar los eliminados de la lista local
        const lista = this._registros.getValue().filter((b) => !ids.includes(b.id_Bienes));
        this._registros.next(lista);

        //  Actualizar contador y recargar paginados
        this._total.next(this._registros.getValue().length);
        this.getRegistrosPaginados().subscribe();

        this.mensaje.exito(`Se eliminaron ${ids.length} bienes`);
      }),
      catchError((err) => {
        this.mensaje.error('No se pudieron eliminar');
        return throwError(() => err);
      }),
    );
  }

  // ---------------------- Registro masivo ---------------------- //
  registrarMasivo(archivo: File) {
    const formData = new FormData();
    formData.append('file', archivo);

    return this.http.post<RecepcionBinesDto[]>(`${this.Urlbase}/registrar-masivo`, formData).pipe(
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


  
 registrarMasivoDTO(file: File): Observable<{ idLote: string; bienes: any[] }> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post<{ idLote: string; bienes: any[] }>(
    `${this.Urlbase}/registrar-masivo`,
    formData
  );
}

  revertirLote(idLote: string): Observable<any> {
    const usuario = this.authService.getUsuarioActual(); 

    return this.http.post(`${this.Urlbase}/revertir-lote`, {
      idLote: idLote,
      usuario: usuario?.nombre_Usuario, 
    });
  }


  RevertirCambios(loteId: string) {
  const params = new HttpParams().set('idlote', loteId);
  return this.http.post('https://localhost:7264/api/RecepcionBines/revertir-lote', null, { params });
}




  // ---------------------- Búsqueda ---------------------- //
  buscarBien(filtro: string) {
    return this.http
      .get<RecepcionBinesDto[]>(`${this.Urlbase}/buscar?filtro=${encodeURIComponent(filtro)}`)
      .pipe(
        tap((data) => this._registros.next(data)),
        catchError((err) => {
          this.mensaje.error('Error al buscar bienes');
          return throwError(() => err);
        }),
      );
  }

  // ---------------------- Stock bajo ---------------------- //
  getStockBajo(): void {
    this.http
      .get<RecepcionBinesDto[]>(`${this.Urlbase}/stock-bajo`)
      .pipe(
        catchError((err) => {
          if (err.status === 404) return of([]);
          this.mensaje.error('Error al obtener bienes con stock bajo');
          return of([]);
        }),
      )
      .subscribe((data) => this.stockBajoSubject.next(data));
  }

  // ---------------------- Paginación ---------------------- //

  getRegistrosPaginados() {
    this._loading.next(true);

    // Convertimos NgbDateStruct a string DD/MM/YYYY
    const fechaInicioParam = this.fechaInicio
      ? `${String(this.fechaInicio.day).padStart(2, '0')}/${String(this.fechaInicio.month).padStart(2, '0')}/${this.fechaInicio.year}`
      : '';

    const fechaFinParam = this.fechaFin
      ? `${String(this.fechaFin.day).padStart(2, '0')}/${String(this.fechaFin.month).padStart(2, '0')}/${this.fechaFin.year}`
      : '';

    console.log('Enviando al backend:', fechaInicioParam, fechaFinParam);

    return this.http
      .get<{
        registros: RecepcionBinesDto[];
        total: number;
      }>(`${this.Urlbase}/paginado?page=${this.page}&pageSize=${this.pageSize}&searchTerm=${encodeURIComponent(this.searchTerm)}&filtrarStockBajo=${this.filtrarStockBajo}&fechaInicio=${fechaInicioParam}&fechaFin=${fechaFinParam}`)
      .pipe(
        tap((res) => {
          // Extraemos solo el nombre de la imagen
          const registrosTransformados: RecepcionBinesDto[] = res.registros.map((registro) => ({
            ...registro,
            imagen: registro.imagen ? registro.imagen.split('/').pop() || null : null,
          }));

          console.log('Respuesta backend:', res);
         this._registros.next(registrosTransformados);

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

  // ---------------------- Actualizar Stock ---------------------- //
  updateStock(id: number, cantidad: number) {
    return this.http
      .put<RecepcionBinesDto>(`${this.Urlbase}/ActualizarStock/${id}`, { cantidad })
      .pipe(
        tap((actualizado) => {
          const lista = this._registros
            .getValue()
            .map((b) => (b.id_Bienes === id ? actualizado : b));
          this._registros.next(lista);
          this.mensaje.exito('Stock actualizado correctamente');
        }),
        catchError((err) => {
          this.mensaje.error('Error al actualizar stock');
          return throwError(() => err);
        }),
      );
  }


  
}
