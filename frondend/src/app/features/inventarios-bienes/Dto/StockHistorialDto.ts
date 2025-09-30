export interface StockHistorialDto {
  idHistorial: number;
  idStock: number;
  idBienes: number;
  idAlmacen: number;
  cantidad: number;
  tipoMovimiento: string;
  precioUnitario?: number;
  observacion?: string;
  usuario: string;
  fechaMovimiento: string;
  precioUnitarioAnterior: number;
  precioUnitarioNuevo: number;
  nombreBien: string;
  nombreAlmacen?: string;
}
