export interface RegistrarBienDto {
  idBienes?: number;              // ← idem backend
  nombre: string;
  marca: string;
  codigo: string;
  cantidadTotal: number;          // ← minuscula
  unidad: string;
  fecha: string;
 idCategoria?: number | null;   // aceptar null
  nombreCategoria?: string;       // ← agrega esto si quieres mostrarla
  imagen: string | null;
}
