export interface ControlStockCategoriaDto {
  idControlStock: number;
  idAlmacen?: number | null;
  cantidadMinima: number;
  listaCategorias: number[]; 
  fechaCreacion: string; 
}

export interface CreateControlStockCategoriaDto {
  idAlmacen?: number | null;
  cantidadMinima: number;
  listaCategorias: number[];
}

export interface UpdateControlStockCategoriaDto {
  idAlmacen?: number | null;
  cantidadMinima: number;
  listaCategorias: number[];
}
