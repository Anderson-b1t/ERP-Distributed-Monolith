import { environment } from "@/src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MensajeService } from "./eventos.service";
import { BehaviorSubject, catchError, Observable, tap, throwError } from "rxjs";
import { EmpleadoDto } from "../Dto/EmpleadoDto";

@Injectable({
  providedIn: 'root'
})
export class EmpleadosService {
//endpoints
private endpoint: string = environment.apiURL;
private Urlbase: string = `${this.endpoint}Empleados`;  


// private _loading = new BehaviorSubject<boolean>(false);//privado
// loading$ = this._loading.asObservable();//publico

private _listEmpleados= new BehaviorSubject<EmpleadoDto[]>([]);
listEmpleados$ = this._listEmpleados.asObservable();

// private _total = new BehaviorSubject<number>(0);
// total$ = this._total.asObservable();

constructor(private http: HttpClient, private mensaje: MensajeService) {}

//empleadosMecanicos(crear una mas para todos los empleados)
getSololistadoEmpleados(): Observable<EmpleadoDto[]> {
    // this._loading.next(true);

    return this.http.get<EmpleadoDto[]>(`${this.Urlbase}`).pipe(
    tap((res) => {
        this._listEmpleados.next(res ?? []);
        // this._loading.next(false);

        if (!res || res.length === 0) {
        this.mensaje.info('No se encontraron Empleados');
        }
    }),
    catchError((err) => {
        // this._loading.next(false);
        this._listEmpleados.next([]);
        this.mensaje.error('Error al cargar listado de Empleados');
        return throwError(() => err);
    })
    );
}

}