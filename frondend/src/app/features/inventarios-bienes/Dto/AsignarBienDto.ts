// DTO para recibir datos del backend
export interface AsignarBienDto {
  idAsignacionBien: number;
  idBienes: number;
  idEmpleado: number;
  idAlmacen: number;
  cantidadEntregada: number;
  fechaAsignacion: string; // ISO string
  fechaDevolucion?: string | null; // Nullable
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
