// DTO para recibir datos del backend
export interface AsignarBienDto {
  idAsignacionBien: number;
  idBienes: number;
  idEmpleado: number;
  idAlmacen: number;
  cantidadEntregada: number;
  fechaAsignacion: string; // ISO string
  fechaDevolucion?: string | null; // Nullable

  // Nuevos campos que trae el backend
  nombreBien: string;
  dniEmpleado: string;
  nombreEmpleado: string;
  nombreAlmacen: string;
}

// DTO para crear un nuevo registro
export interface CreateAsignarBienDto {
  idBienes: number;
  idEmpleado: number;
  idAlmacen: number;
  cantidadEntregada: number;
  fechaAsignacion: string; // ISO string
  fechaDevolucion?: string | null; // Nullable
}

// DTO para actualizar (igual que Create)
export interface UpdateAsignarBienDto extends CreateAsignarBienDto {}

export interface BienCantidadDto {
  idBien: number;
  cantidad: number;
 observacion?: string |null; 
}

export interface TransferirBienesDto {
  idAlmacenOrigen: number;
  idAlmacenDestino: number;
  bienes: BienCantidadDto[];

}

export interface PagedResponse<T> {
  data: T[];
  total: number;
}

export interface TransferenciaResponse {
  mensaje: string;
}
