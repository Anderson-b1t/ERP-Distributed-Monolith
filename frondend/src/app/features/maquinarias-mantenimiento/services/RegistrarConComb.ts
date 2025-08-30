
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { MensajeService } from "./eventos.service";
import { RegistrarConCombDto } from "../Dto/RegistrarConCombDto";
import { BehaviorSubject, catchError, tap, throwError } from "rxjs";
import { environment } from "@/src/environments/environment";

@Injectable({
  providedIn: 'root'
})
export class RegistrarConComb{

    private endpoint: string = environment.apiURL;
    private Urlbase: string = `${this.endpoint}Maquinaria`;//apunta al controaldor

      private _registros = new BehaviorSubject<RegistrarConCombDto[]>([]);
      registros$ = this._registros.asObservable();

    constructor(private http: HttpClient, private mensaje: MensajeService) {}
 
    
      // Actualizar
    RegistrarConCombustible(id: number, data: RegistrarConCombDto) {
        return this.http.put<RegistrarConCombDto>(`${this.Urlbase}/${id}`, data).pipe(
          tap((registrado) => {
            const lista = this._registros.getValue().map((b) => (b.idconComb === id ? registrado : b));
            this._registros.next(lista);
            this.mensaje.exito('Registro actualizado correctamente');
          }),
          catchError((err) => {
            this.mensaje.error('Error al actualizar el registro');
            return throwError(() => err);
          }),
        );
      }
}