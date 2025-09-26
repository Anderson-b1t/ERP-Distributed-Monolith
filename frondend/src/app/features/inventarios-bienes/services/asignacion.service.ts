import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import {
  AsignarBienDto,
  BienCantidadDto,
  CreateAsignarBienDto,
  TransferenciaResponse,
  TransferirBienesDto,
  UpdateAsignarBienDto,
} from '../Dto/AsignarBienDto';
import { environment } from '@/src/environments/environment';

// 🔹 Estructura para la respuesta paginada
export interface PagedResponse<T> {
  data: T[];
  total: number;
}

@Injectable({
  providedIn: 'root',
})
export class AsignarBienService {
  private endpoint = environment.apiURL;
  private Urlbase = `${this.endpoint}AsignarBien`;

  constructor(private http: HttpClient) {}

  // ✅ Crear asignación
  createAsignacion(dto: CreateAsignarBienDto): Observable<number> {
    return this.http.post<number>(this.Urlbase, dto);
  }

  CrearasignacionCampamento(
    dto: Omit<CreateAsignarBienDto, 'idAlmacen'>,
    idAlmacen: number,
  ): Observable<any> {
    return this.http.post<any>(`${this.Urlbase}/asignar/${idAlmacen}`, dto);
  }

  // ✅ Obtener todas las asignaciones (sin filtros ni paginado)
  getAsignaciones(): Observable<AsignarBienDto[]> {
    return this.http.get<AsignarBienDto[]>(this.Urlbase);
  }

  // ✅ Obtener asignaciones con filtros y paginación
  getAsignacionesFiltradas(
    search?: string,
    fechaInicio?: string,
    fechaFin?: string,
    page: number = 1,
    pageSize: number = 10,
  ): Observable<PagedResponse<AsignarBienDto>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);

    if (search) params = params.set('search', search);
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);

    // 👇 ojo: ahora apunta a /paged
    return this.http.get<PagedResponse<AsignarBienDto>>(`${this.Urlbase}/paged`, { params });
  }

  updateAsignacion(id: number, dto: UpdateAsignarBienDto): Observable<void> {
    return this.http.put<void>(`${this.Urlbase}/${id}`, dto);
  }

  // ✅ Eliminar asignación
  deleteAsignacion(id: number): Observable<void> {
    return this.http.delete<void>(`${this.Urlbase}/${id}`);
  }

  transferirBienes(dto: TransferirBienesDto): Observable<TransferenciaResponse> {
    return this.http.post<TransferenciaResponse>(`${this.Urlbase}/Transferir`, dto);
  }

  /**
   * ✅ Transferir bienes en bloque (más eficiente para múltiples bienes)
   * POST: api/AsignarBien/TransferirBloque
   */
  transferirBienesEnBloque(dto: TransferirBienesDto): Observable<TransferenciaResponse> {
    return this.http.post<TransferenciaResponse>(`${this.Urlbase}/TransferirBloque`, dto);
  }

  /**
   * ✅ Método conveniente para transferir un solo bien
   */
  transferirUnBien(
    idBien: number,
    cantidad: number,
    idAlmacenOrigen: number,
    idAlmacenDestino: number,
    observacion: string,
  ): Observable<TransferenciaResponse> {
    const dto: TransferirBienesDto = {
      idAlmacenOrigen,
      idAlmacenDestino,
      bienes: [{ idBien, cantidad }],

    };

    return this.transferirBienes(dto);
  }

  /**
   * ✅ Método conveniente para transferir múltiples bienes
   */
  transferirMultiplesBienes(
    bienes: BienCantidadDto[],
    idAlmacenOrigen: number,
    idAlmacenDestino: number,
    observacion: string,
  ): Observable<TransferenciaResponse> {
    const dto: TransferirBienesDto = {
      idAlmacenOrigen,
      idAlmacenDestino,
      bienes,

    };

    return this.transferirBienesEnBloque(dto);
  }

  getAsignacionesPaginadas(
    page: number,
    pageSize: number,
    idAlmacen: number | null,
    searchTerm?: string,
    fechaInicio?: string,
    fechaFin?: string,
  ): Observable<PagedResponse<AsignarBienDto>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);

    if (idAlmacen !== null) params = params.set('idAlmacen', idAlmacen.toString());
    if (searchTerm) params = params.set('searchTerm', searchTerm);
    if (fechaInicio) params = params.set('fechaInicio', fechaInicio);
    if (fechaFin) params = params.set('fechaFin', fechaFin);

    return this.http.get<PagedResponse<AsignarBienDto>>(`${this.Urlbase}/paginadoAsig`, { params });
  }
}
