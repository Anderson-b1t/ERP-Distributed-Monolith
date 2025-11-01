export interface MaquinariaDto {
  id_bienes: number;
  nombre: string;       
  marca?: string;      
  codigo?: string;       
  descripcion?: string; 
  imagen?: string | null;
   estaAsignado: boolean;
}


export interface RegistroMaquinariaDto {
  nombre: string;
  marca?: string;
  codigo?: string;
  descripcion?: string;
  imagen?: string | null;
  idAlmacen: number;
  precioUnitario?: number;  
  observacion?: string;
  fecha?:string;  
}