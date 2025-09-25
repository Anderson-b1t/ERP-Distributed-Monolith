// Representa un stock existente
export interface StockDto {
  id_Stock: number;
 id_Bienes?: number;
  id_Almacen: number;
  cantidad: number;
  fecha: string;
  tipo_movimiento: string;
  precioUnitario?: number;
  observacion?: string;
}

