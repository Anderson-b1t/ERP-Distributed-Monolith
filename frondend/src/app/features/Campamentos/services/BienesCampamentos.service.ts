import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '@/src/environments/environment';
import { BehaviorSubject, catchError, Observable, of } from 'rxjs';
import { BienesCampamentosDto } from '../Dto/BienesCampamentosDto';

export interface PaginacionResponse {
  registros: BienesCampamentosDto[];
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class BienesCampamentoService {
  private urlBase = `${environment.apiURL}BienesCampamentos`;
  private urlBase2 = 'https://localhost:7264/uploadsBien/ImagenBien/';
  
    public stockBajoSubject = new BehaviorSubject<BienesCampamentosDto[]>([]);
    stockBajo$ = this.stockBajoSubject.asObservable();
  
  constructor(private http: HttpClient) {}

  getImagenCompleta(ruta?: string): string {
    if (!ruta) return '';
    // Quita la barra inicial si la hay y concatena con la URL base

    return `${this.urlBase2}${ruta.startsWith('/') ? ruta : '/' + ruta}`;
  }

getRegistrosPaginados(
  page: number,
  pageSize: number,
  idAlmacen: number,
  searchTerm: string = '',
  filtrarStockBajo: boolean = false
): Observable<PaginacionResponse> {
  return this.http.get<PaginacionResponse>(
    `${this.urlBase}/paginado?page=${page}&pageSize=${pageSize}&searchTerm=${encodeURIComponent(searchTerm)}&filtrarStockBajo=${filtrarStockBajo}&idAlmacen=${idAlmacen}`
  );
}

  

  // Nuevo método para extraer solo el nombre del archivo
  getNombreArchivo(imagen?: string): string | undefined {
    if (!imagen) return undefined;
    const partes = imagen.split('/');
    return partes[partes.length - 1]; // devuelve solo "e2175d78-a960-42fb-b607-82835a8227eb.jpg"
  }






 getStockBajo(idAlmacen?: number): Observable<{ registros: BienesCampamentosDto[], total: number }> {
    let params = new HttpParams();
    if (idAlmacen) {
      params = params.set('idAlmacen', idAlmacen);
    }
    return this.http.get<{ registros: BienesCampamentosDto[], total: number }>(
      `${this.urlBase}/stock-bajo`, 
      { params }
    );
  }


  getStockBajoPaginado(idAlmacen: number, page: number = 1, pageSize: number = 10): Observable<{ registros: BienesCampamentosDto[], total: number }> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize);

    return this.http.get<{ registros: BienesCampamentosDto[], total: number }>(
      `${this.urlBase}/StockBajo/${idAlmacen}`, 
      { params }
    );
  }



}
