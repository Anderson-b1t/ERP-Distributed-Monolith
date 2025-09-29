import { environment } from "@/src/environments/environment";
import { HttpClient } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { MermaCampamentoDto } from "../Dto/MermaCampamentoDto"; 

@Injectable({
  providedIn: 'root',
})
export class MermaCampamentoService {
  private urlBase = `${environment.apiURL}MermaCampamento`;

  constructor(private http: HttpClient) {}

  //  Registrar nueva merma
  create(merma: MermaCampamentoDto): Observable<any> {
    return this.http.post<any>(`${this.urlBase}`, merma);
  }

  //  Listar todas las mermas
  getAll(): Observable<MermaCampamentoDto[]> {
    return this.http.get<MermaCampamentoDto[]>(`${this.urlBase}`);
  }

  //  Obtener una merma por Id
  getById(id: number): Observable<MermaCampamentoDto> {
    return this.http.get<MermaCampamentoDto>(`${this.urlBase}/${id}`);
  }

    getByAlmacen(idAlmacen: number): Observable<MermaCampamentoDto[]> {
    return this.http.get<MermaCampamentoDto[]>(`${this.urlBase}/almacen/${idAlmacen}`);
  }

}
