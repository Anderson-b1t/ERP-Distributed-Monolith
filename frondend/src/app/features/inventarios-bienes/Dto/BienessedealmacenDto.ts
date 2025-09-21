export interface BienesSedeAlmacenDto {
  idBsa: number;
  idBienes: number;
  nombreBien: string;
  idAlmacen: number;
  nombreAlmacen: string;
  cantidad: number;
  fechaAsignacion: string; // viene como string desde el backend (ISO date)
  fechaConfirmacion?:string ;
  estado: string;
}

// CreateBienesSedeAlmacenDto.ts
export interface CreateBienesSedeAlmacenDto {
  idBienes: number;
  idAlmacen: number;
  cantidad: number;
  fechaAsignacion?: string;
  estado: string;
}

// UpdateBienesSedeAlmacenDto.ts
export interface UpdateBienesSedeAlmacenDto {
  idBsa: number;
  idBienes: number;
  idAlmacen: number;
  cantidad: number;
  fechaAsignacion: string;
  estado: string;
}
