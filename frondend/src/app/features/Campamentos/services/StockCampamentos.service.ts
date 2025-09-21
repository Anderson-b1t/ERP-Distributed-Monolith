import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '@/src/environments/environment';
import { Observable } from 'rxjs';
import { StockCampamento } from '../Dto/StockCampamentoDto';



@Injectable({
  providedIn: 'root'
})
export class StockCampamentosService {
  private urlBase = `${environment.apiURL}StockCampamento`;

  constructor(private http: HttpClient) {}

  // 1. Listar stock de un almacén
  getStockPorAlmacen(idAlmacen: number): Observable<StockCampamento[]> {
    return this.http.get<StockCampamento[]>(`${this.urlBase}/PorAlmacen/${idAlmacen}`);
  }

  // 2. Consultar stock de un bien específico en un almacén
  getStockPorBien(idBien: number, idAlmacen: number): Observable<StockCampamento> {
    return this.http.get<StockCampamento>(`${this.urlBase}/PorBien/${idBien}/${idAlmacen}`);
  }

  // 3. Insertar nuevo stock
  insertarStock(stock: StockCampamento): Observable<any> {
    return this.http.post<any>(this.urlBase, stock);
  }

  // 4. Actualizar stock (sumar/restar)
  actualizarStock(idBien: number, idAlmacen: number, cantidad: number): Observable<any> {
    return this.http.put<any>(
      `${this.urlBase}/Actualizar?idBien=${idBien}&idAlmacen=${idAlmacen}&cantidad=${cantidad}`,
      {}
    );
  }




  
}
