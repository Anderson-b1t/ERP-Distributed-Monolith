import { environment } from "@/src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { BehaviorSubject, catchError, Observable, tap, throwError } from "rxjs";
import { MensajeService } from "./eventos.service";
import { AlmacenDto } from "../Dto/AlmacenDto";


@Injectable({
  providedIn: 'root'
})
export class AlmacenService {

//endpoints
private endpoint: string = environment.apiURL;
private Urlbase: string = `${this.endpoint}AsignacionMaquina`;

private _listAlmacenes= new BehaviorSubject<AlmacenDto[]>([]);
listAlamcenes$ = this._listAlmacenes.asObservable();


constructor(private http: HttpClient, private mensaje: MensajeService) {}


  // ==========================================================
  // 📋 LISTADO DE ALMACENES
  // ==========================================================
getListadoAlmacen(): Observable<AlmacenDto[]> {
    // this._loading.next(true);

    return this.http.get<AlmacenDto[]>(`${this.Urlbase}/listAlmacen`).pipe(
    tap((res) => {
        this._listAlmacenes.next(res ?? []);
        // this._loading.next(false);

        if (!res || res.length === 0) {
        this.mensaje.info('No se encontraron almacenes');
        }
    }),
    catchError((err) => {
        // this._loading.next(false);
        this._listAlmacenes.next([]);
        this.mensaje.error('Error al cargar listado de almacenes');
        return throwError(() => err);
    })
    );
}


}