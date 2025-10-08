export interface RecepcionBinesDto {
  id_Bienes: number;
  nombre: string;
  marca: string;
  codigo: string;
  cantidadTotal: number;
  unidad: string;
  fecha: string;
  tipoMovimiento: string;
  categoriaNombre: string;
  idCategoria: number | null;

  imagen: string | null;
  descripcion: string | null;
  idAlmacen: number;
}

