export interface RepuestoInsumoDto{
  id_bienes: number;
  nombre: string;        // ← minúscula (como el backend)
  marca?: string;        // ← minúscula
  codigo?: string;       // ← minúscula  
  descripcion?: string;  // ← con "i" (como el backend)
  imagen?: string | null;
    
}