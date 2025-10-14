import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MensajeService } from './eventos.service';
import { BehaviorSubject, catchError, firstValueFrom, tap, throwError } from 'rxjs';

import { MantenimientoDto, RegistroMantenimientoDto } from '../Dto/MantenimientoDto';
import { NgbDateStruct } from '@ng-bootstrap/ng-bootstrap';

@Injectable({
  providedIn: 'root'
})
export class MantenimientoService {

  ///Variables 
  public BusquedaPor: string = '';
  public NumPagina: number = 1;
  public TamPaginado: number = 5;

  fechaInicio: NgbDateStruct | null = null;
  fechaFin: NgbDateStruct | null = null;

  //endpoints
  private endpoint: string = environment.apiURL;
  private Urlbase: string = `${this.endpoint}Mantenimiento`;

  constructor(private http: HttpClient, private mensaje: MensajeService) {}

  // Estados reactivos
  private _loading = new BehaviorSubject<boolean>(false);//observable privado, usa next
  loading$ = this._loading.asObservable();//solo lectura, mediante este valor se puede suscribirse

  private _listPagMantenimientos= new BehaviorSubject<MantenimientoDto[]>([]);
 mantenimientos$ = this._listPagMantenimientos.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  getRegistrosPaginadosMantenimiento(
    NumPagina: number,
    TamPaginado: number,
    BusquedaPor: string = '',  
    fechaInicio:NgbDateStruct | null,   // opcional, formato "YYYY-MM-DD"
    fechaFin: NgbDateStruct  | null      // opcional, formato "YYYY-MM-DD"
  ) { this._loading.next(true);
    
    // ✅ CORREGIDO: Convertimos NgbDateStruct → string (YYYY-MM-DD)
    const formatoFecha = (f: NgbDateStruct | null): string =>
      f ? `${f.year}-${String(f.month).padStart(2, '0')}-${String(f.day).padStart(2, '0')}` : '';

    const params = new URLSearchParams({
      page: NumPagina.toString(),
      pageSize: TamPaginado.toString(),
      searchTerm: BusquedaPor || '',
      fechaInicio: formatoFecha(fechaInicio),
      fechaFin: formatoFecha(fechaFin)
    });

        // ✅ CORREGIDO:
    const url = `${this.Urlbase}?${params.toString()}`;



      return this.http
        // .get<{ registros: MantenimientoDto[]; total: number }>(
        //   `${this.Urlbase}?page=${NumPagina}&pageSize=${TamPaginado}&searchTerm=${encodeURIComponent(BusquedaPor)}&fechaInicio=${fechaInicio}&fechaFin=${fechaFin}`
        // )
        .get<{ registros: MantenimientoDto[]; total: number }>(url)
        .pipe(
          tap((res) => {
            this._listPagMantenimientos.next(res.registros ?? []); // siempre array
            this._total.next(res.total ?? 0);
            this._loading.next(false);
    
            if ((res.total ?? 0) === 0) {
              this.mensaje.info('No se encontraron Mantenimientos');
            }
          }),
          catchError((err) => {
            this._loading.next(false);
            this._listPagMantenimientos.next([]);
            this._total.next(0);
    
            this.mensaje.error('Error al cargar tabla Mantenimientos');
            return throwError(() => err);
          })
        );
  }
  //----NUEVO REGISTRODE Mantenimiento--//
createRegistoMantenimiento(dto: RegistroMantenimientoDto) {
  return this.http.post<number>(this.Urlbase, dto).pipe(
    tap((id) => {
      this.mensaje.exito('Registro de Mantenimiento creado correctamente');
      console.log('Nuevo ID:', id);
    }),
    catchError((err) => {
      this.mensaje.error('Error al crear Registro de Mantenimiento');
      return throwError(() => err);
    })
  );
}
  



  // ==========================================================
  // 📋 FILTRADOS (para exportar PDF / Excel)
  // ==========================================================
  async getRegistrosFiltradosMantenimiento(
    BusquedaPor: string = '',
    fechaInicio: NgbDateStruct | null,
    fechaFin: NgbDateStruct | null
  ) {
    // 🔹 Convertimos fechas
    const formatoFecha = (f: NgbDateStruct | null): string =>
      f
        ? `${f.year}-${String(f.month).padStart(2, '0')}-${String(f.day).padStart(2, '0')}`
        : '';

    const params = new URLSearchParams({
      searchTerm: BusquedaPor || '',
      fechaInicio: formatoFecha(fechaInicio),
      fechaFin: formatoFecha(fechaFin),
    });

    const url = `${this.Urlbase}/exportar?${params.toString()}`;

    try {
      const response = await firstValueFrom(
        this.http
          .get<MantenimientoDto[]>(url)
          .pipe(catchError((err) => throwError(() => err)))
      );

      return response;
    } catch (err) {
      this.mensaje.error('Error al obtener mantenimientos filtrados');
      throw err;
    }}

}
