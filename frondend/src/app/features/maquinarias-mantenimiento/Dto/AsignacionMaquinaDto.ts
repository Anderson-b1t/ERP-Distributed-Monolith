export interface HistorialAsignacionDto {
  idHistorial: number;
  idAsignacionBien: number;
  idBienes: number;
  nombreBien: string;
  idEmpleado: number;
  nombreEmpleado: string;
  idAlmacen: number;
  cantidadEntregada: number;
  fechaAsignacion: string;  // formato ISO
  fechaDevolucion: string | null;
  observacion: string;
  nombreAlmacen: string;
}




export interface AsignarMaquinaDto {
  id_asignacion_bien?: number;      // opcional (autoincremental)
  id_bienes: number;
  id_empleado: number;
  id_almacen: number;
  // cantidad_entregada: number;
  fecha_asignacion: string;         // formato ISO (ej. '2025-10-19T00:00:00Z')
  fecha_devolucion?: string | null; // puede ser null o no estar presente
  observacion?: string | null;
}
