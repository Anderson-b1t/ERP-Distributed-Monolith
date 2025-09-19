export interface BienesCampamentosDto {
  id_Bienes: number;
  nombre?: string;
  marca?: string;
  codigo?: string;
  cantidadTotal?: number;
  unidad?: string;
  fecha?: string; // se puede usar string para recibir el DateTime del backend
  categoriaNombre?: string;
  descripcion?: string;
  imagen?: string;
}
