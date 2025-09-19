import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '@/src/environments/environment';
import { Observable } from 'rxjs';
import { BienesCampamentosDto } from '../Dto/BienesCampamentosDto';

export interface PaginacionResponse {
  registros: BienesCampamentosDto[];
  total: number;
}

@Injectable({
  providedIn: 'root'
})
export class BienesCampamentoService {
  private urlBase = `${environment.apiURL}BienesCampamentos`;
 private urlBase2 = 'https://localhost:7264/uploadsBien/ImagenBien/';
  constructor(private http: HttpClient) {}



  getImagenCompleta(ruta?: string): string {
  if (!ruta) return '';
  // Quita la barra inicial si la hay y concatena con la URL base
  
  return `${this.urlBase2}${ruta.startsWith('/') ? ruta : '/' + ruta}`;
}

   getRegistrosPaginados(
    page: number = 1,
    pageSize: number = 10,
    idAlmacen: number,
    searchTerm: string = '',
    filtrarStockBajo: boolean = false
  ): Observable<PaginacionResponse> {
    let params = new HttpParams()
      .set('page', page)
      .set('pageSize', pageSize)
      .set('idAlmacen', idAlmacen)
      .set('searchTerm', searchTerm)
      .set('filtrarStockBajo', filtrarStockBajo);

    return this.http.get<PaginacionResponse>(`${this.urlBase}/paginado`, { params });
  }

  // Nuevo método para extraer solo el nombre del archivo
  getNombreArchivo(imagen?: string): string | undefined {
    if (!imagen) return undefined;
    const partes = imagen.split('/');
    return partes[partes.length - 1]; // devuelve solo "e2175d78-a960-42fb-b607-82835a8227eb.jpg"
  }


}
