export interface StockCampamento {
  idStockCampamento: number;
  idBienes: number;
  nombreBien: string;
  idAlmacen: number;
  nombreAlmacen: string;
  cantidad: number;
  fechaActualizacion: string; // viene como ISO string desde el backend
}
