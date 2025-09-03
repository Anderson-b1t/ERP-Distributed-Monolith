export interface CategoriaBienDto {
  idCategoria: number;
  nombre: string;
  descripcion: string;
  Id_tipoBien: number;

}

export interface CreateCategoriaDto {
  nombre: string;
  descripcion: string;
  Id_tipoBien: number;
}
