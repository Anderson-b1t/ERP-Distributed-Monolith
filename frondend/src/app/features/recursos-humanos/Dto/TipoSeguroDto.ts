// tipo-seguro.dto.ts

export interface TipoSeguroDto {
  id_Tipo_Seguro: number;
  nombre: string;
  descripcion?: string;
  porcentaje?: number;
  obligatorio: boolean; // por defecto true
}

export interface CreateTipoSeguroDto {
  nombre: string;
  descripcion?: string;
  porcentaje?: number;
  obligatorio: boolean;
}

export interface UpdateTipoSeguroDto extends CreateTipoSeguroDto {
  // puedes mantenerlo vacío porque hereda de CreateTipoSeguroDto
}
