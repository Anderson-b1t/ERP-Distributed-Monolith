export interface MaquinaDto {
  idBienes?: number;              // ← idem backend
  nombre: string;
  marca: string;
  codigo: string;
  cantidadTotal: number;          // ← minuscula
  unidad: string;
  fecha: string;
  idCategoria?: number;           // ← sin underscore
  nombreCategoria?: string;       // ← agrega esto si quieres mostrarla
  imagen: string | null;
}
