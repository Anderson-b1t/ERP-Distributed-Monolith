export interface MermaCampamentoDto {
  idMerma: number;
  idRecepcion: number;
  idBsa: number;
  idBienes: number;
  idAlmacen: number;
  cantidadAsignada: number;
  cantidadRecibida: number;
  cantidadFaltante: number;
  fechaRegistro: string; // se maneja como string ISO al venir del backend
  usuario?: string;
  observacion?: string;
  nombreBien?: string;
  nombreAlmacen?:string;
}
