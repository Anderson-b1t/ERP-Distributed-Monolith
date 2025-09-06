export interface MaquinariaDto {
  Id_Bienes: number;              // ← idem backend
  Nombre: string;
  Marca: string;
  Codigo: string;
  Descripcion?: string;  
  ImagenBase64: string | null;
}
