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
  totalRegistros?: number;
  precioUnitario?: number;
  observacion?: string;
}

export interface CreateRecepcionBinesDto {
  id_Bienes?: number;
  nombre: string;
  marca: string;
  codigo: string;
  cantidadTotal: number;
  unidad: string;
  fecha: string;
  tipoMovimiento: string;
  categoriaNombre: string;
  idCategoria: number | null;
  imagen: string | null; //  aca se cambia para su conversion
  descripcion: string | null;
  idAlmacen: number;
  listaCategorias?: number[]; // si quieres enviar varias categorías
  stockMinimo?: number; // si quieres filtrar por stock mínimo
  precioUnitario?: number;
  observacion?: string;
}

export interface UpdateRecepcionBinesDto extends CreateRecepcionBinesDto {}
