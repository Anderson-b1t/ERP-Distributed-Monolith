export interface CombustibleDto{
  idCombustible: number;
  nombre: string;        // ← minúscula (como el backend)
  marca?: string;        // ← minúscula
  codigo?: string;
  unidad?:string;
  descripcion?: string;  
  cantidad?:number;
  imagen?: string | null;
  idAlmacen?:string;
    
}
