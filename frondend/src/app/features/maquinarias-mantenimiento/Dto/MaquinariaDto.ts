export interface MaquinariaDto {
  id_bienes: number;
  nombre: string;        // ← minúscula (como el backend)
  marca?: string;        // ← minúscula
  codigo?: string;       // ← minúscula  
  descripcion?: string;  // ← con "i" (como el backend)
  imagen?: string | null;
}


export interface RegistroMaquinariaDto {
  nombre: string;
  marca?: string;
  codigo?: string;
  descripcion?: string;
  // imagen?: string;
  imagen?: string | null;
  idAlmacen: number;
  precioUnitario?: number;   // opcional, con valor por defecto en el backend si no se envía
  observacion?: string;
  //fecha?: Date | null;       // se puede enviar o dejar que el SP use GETDATE()
  fecha?:string;  

}