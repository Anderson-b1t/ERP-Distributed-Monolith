import { environment } from '@/src/environments/environment';
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { MensajeService } from './eventos.service';
import { BehaviorSubject, catchError, Observable, tap, throwError } from 'rxjs';
import { MaquinaDto } from 'src/app/features/maquinarias-mantenimiento/Dto/MaquinaDto';
import { SortColumn, SortDirection } from '../../maquinarias-mantenimiento/components/Tabla/sortable.directive';

@Injectable({
  providedIn: 'root'
})
export class ServicioMaquinaria {
  ///Variables 
  public BusquedaPor: string = '';
  public  NumPagina: number = 1;
  public TamPaginado: number = 10;
  public sortColumn: SortColumn = '';
  public sortDirection: SortDirection = '';
  public filtrarStockBajo: boolean = false;

  //endpoints
  private endpoint: string = environment.apiURL;
  private Urlbase: string = `${this.endpoint}Maquinaria`;//apunta al controaldor

  //constructor
  constructor(private http: HttpClient, private mensaje: MensajeService) {}

  // Estados reactivos
  private _loading = new BehaviorSubject<boolean>(false);
  loading$ = this._loading.asObservable();

  private ListPagMaquina = new BehaviorSubject<MaquinaDto[]>([]);
  regMaquina$ = this.ListPagMaquina.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  // Listar todos los registros paginado de las maquinas
  getRegistrosPaginadosMaquina(
    NumPagina: number,
    TamPaginado: number,
    BusquedaPor: string = '',
    filtrarStockBajo: boolean = false) {

    this._loading.next(true);

    return this.http
      .get<{ registros: MaquinaDto[]; total: number }>(
        `${this.Urlbase}/pagMaquina?page=${NumPagina}&pageSize=${TamPaginado}&searchTerm=${encodeURIComponent(BusquedaPor)}&filtrarStockBajo=${filtrarStockBajo}`
      )
      .pipe(
        tap((res) => {
          this.ListPagMaquina.next(res.registros);
          this._total.next(res.total);
          this._loading.next(false);
        }),
        catchError((err) => {
          this._loading.next(false);
          this.mensaje.error('Error al cargar registros');
          return throwError(() => err);
        })
      );
  }



  
}
