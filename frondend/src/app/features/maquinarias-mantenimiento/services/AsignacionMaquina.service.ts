import { environment } from "@/src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MensajeService } from "./eventos.service";
import { BehaviorSubject, catchError, firstValueFrom, tap, throwError } from "rxjs";
import { NgbDateStruct } from "@ng-bootstrap/ng-bootstrap";
import { AsignarMaquinaDto, HistorialAsignacionDto } from "../Dto/AsignacionMaquinaDto";


@Injectable({
  providedIn: 'root'
})
export class AsignacionMaquinaService {
public BusquedaPor: string = '';
public NumPagina: number = 1;
public TamPaginado: number = 5;
fechaInicio: NgbDateStruct | null = null;
fechaFin: NgbDateStruct | null = null;

//endpoints
private endpoint: string = environment.apiURL;
private Urlbase: string = `${this.endpoint}AsignacionMaquina`;

//constructor
constructor(private http: HttpClient, private mensaje: MensajeService) {}

// Estados reactivos
private _loading = new BehaviorSubject<boolean>(false);//privado
loading$ = this._loading.asObservable();//publico

private _ListPagMaquinaAsignada = new BehaviorSubject<HistorialAsignacionDto[]>([]);//envia el ultimo valro
regMaquina$ = this._ListPagMaquinaAsignada.asObservable();

private _total = new BehaviorSubject<number>(0);
total$ = this._total.asObservable();


getRegistrosPaginadosRegistroAsignacionMaquina(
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
        .get<{ registros: HistorialAsignacionDto[]; total: number }>(url)
        .pipe(
          tap((res) => {
            this._ListPagMaquinaAsignada.next(res.registros ?? []); // siempre array
            this._total.next(res.total ?? 0);
            this._loading.next(false);
    
            if ((res.total ?? 0) === 0) {
              this.mensaje.info('No se encontraron Registros de asignaciones de maquinas');
            }
          }),
          catchError((err) => {
            this._loading.next(false);
            this._ListPagMaquinaAsignada.next([]);
            this._total.next(0);
    
            this.mensaje.error('Error al cargar tabla Registros de asignaciones de maquinas');
            return throwError(() => err);
          })
        );
  }


//----NUEVO REGISTRODE PARA ASIGNAR UNA MAQUINA--//
createRegistoAsignacionMaquina(dto: AsignarMaquinaDto) {
  return this.http.post<number>(this.Urlbase, dto).pipe(
    tap((id) => {
      this.mensaje.exito('Registro de Asignacion maquina creado correctamente');
      console.log('Nuevo ID  de asigancion:', id);
    }),
    catchError((err) => {
      this.mensaje.error('Error al crear Registro de Asignacion de maquina');
      return throwError(() => err);
    })
  );
}




  // ==========================================================
  // 📋 FILTRADOS (para exportar PDF / Excel)
  // ==========================================================
  async getRegistrosFiltradosMaquinasAsignadas(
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
          .get<HistorialAsignacionDto[]>(url)
          .pipe(catchError((err) => throwError(() => err)))
      );

      return response;
    } catch (err) {
      this.mensaje.error('Error al obtener registros de asiganciones');
      throw err;
    }}



}