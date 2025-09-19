import { environment } from "@/src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MensajeService } from "./eventos.service";
import { BehaviorSubject, catchError, of, switchMap, tap, throwError } from "rxjs";
import { ConCombustibleDto, RegConCombustibleDto} from "../Dto/ConCombustibleDto";


@Injectable({
  providedIn: 'root'
})
export class ConCombustibleService {
  ///Variables 
  public BusquedaPor: string = '';
  public NumPagina: number = 1;
  public TamPaginado: number = 5;

  //endpoints
  private endpoint: string = environment.apiURL;
  private Urlbase: string = `${this.endpoint}ConCombustible`;
//   private urlBase2 = 'https://localhost:7264/api/RecepcionBines';


  //constructor
  constructor(private http: HttpClient, private mensaje: MensajeService) {}

  // Estados reactivos
  private _loading = new BehaviorSubject<boolean>(false);//privado
  loading$ = this._loading.asObservable();//publico

  private _listPagConCombustible = new BehaviorSubject<ConCombustibleDto[]>([]);//envia el ultimo valro
  regMaquina$ = this._listPagConCombustible.asObservable();

  private _total = new BehaviorSubject<number>(0);
  total$ = this._total.asObservable();

  //para la busqueda
  private _busquedaPor = new BehaviorSubject<string>('');
  busquedaPor$ = this._busquedaPor.asObservable();

  setBusquedaPor(term: string) {
    this._busquedaPor.next(term);
  }

  // Listar todos los registros paginado de las maquinas
 getRegistrosPaginadosConCombustible(
  NumPagina: number,
  TamPaginado: number,
  BusquedaPor: string
) {
  this._loading.next(true);

  return this.http
    .get<{ registros: ConCombustibleDto[]; total: number }>(
      `${this.Urlbase}/pagConCombustible?page=${NumPagina}&pageSize=${TamPaginado}&searchTerm=${encodeURIComponent(BusquedaPor)}`
    )
    .pipe(
      tap((res) => {
        this._listPagConCombustible.next(res.registros ?? []); // siempre array
        this._total.next(res.total ?? 0);
        this._loading.next(false);

        if ((res.total ?? 0) === 0) {
          this.mensaje.info('No se encontraron la lista de consumo de combustible');
        }
      }),
      catchError((err) => {
        this._loading.next(false);
        this._listPagConCombustible.next([]);
        this._total.next(0);

        this.mensaje.error('Error al cargar lista de consumo de combustible');
        return throwError(() => err);
      })
    );
}

  //----NUEVO REGISTRODE CONSUMO COMBUSTIBLE--//
createRegistoConsumoCombustible(dto: RegConCombustibleDto) {
  return this.http.post<number>(this.Urlbase, dto).pipe(
    tap((id) => {
      this.mensaje.exito('Registro de consumo creado correctamente');
      console.log('Nuevo ID:', id);
    }),
    catchError((err) => {
      this.mensaje.error('Error al crear Registro de consumo combustible');
      return throwError(() => err);
    })
  );
}



}
