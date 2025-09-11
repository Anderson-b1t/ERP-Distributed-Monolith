export interface HistorialBienDto {
  idHistorial: number;
  idBien: number;
  operacion: string;  // INSERT, UPDATE, DELETE
  campo?: string;
  valorAnterior?: string;
  valorNuevo?: string;
  fecha: string;
  usuario?: string;
  diferencia?: number;
  stockActual?: number;

  // Extras
  nombreBien?: string;
  categoria?: string;
}
