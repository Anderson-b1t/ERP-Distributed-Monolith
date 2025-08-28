export interface HistorialBienDto {
  idHistorial: number;
  idBien: number;
  operacion: string; // INSERT, UPDATE, DELETE
  campo?: string;
  valorAnterior?: string;
  valorNuevo?: string;
  fecha: string; // 📌 en TS lo manejamos como string (ISO 8601), el backend lo envía como DateTime
  usuario?: string;
  diferencia?: number;
  stockActual?: number;

  // Datos adicionales
  nombreBien?: string;
  categoria?: string;
}
