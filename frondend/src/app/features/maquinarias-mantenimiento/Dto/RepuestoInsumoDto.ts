export interface RepuestoInsumoDto{
  idRepuestoInsumo: number;
  nombre: string;        // ← minúscula (como el backend)
  marca?: string;        // ← minúscula
  codigo?: string;
  unidad?:string;
  descripcion?: string;  
  cantidad?:number;
  imagen?: string | null;
  idAlmacen?:string;
}
export interface RegistroRepuestoDto {
  nombre: string;
  marca?: string;
  codigo?: string;
  descripcion?: string;
  imagen?: string | null;
  idAlmacen: number;
  cantidad:number;
  unidad:string;
  precioUnitario?: number;  
  observacion?: string;
  fecha?:string;  
}