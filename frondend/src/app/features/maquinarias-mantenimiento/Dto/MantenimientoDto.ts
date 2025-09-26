
export interface DetalleMantenimientoDto {
  id_detalle: number;
  id_mantenimiento: number;
  id_bien_repuesto: number;
  nombreRepuesto: string;  
  cantidad: number;
}

export interface MantenimientoDto {
  id_mantenimiento: number;
  id_maquina: number;
  nombreMaquina: string;
  fecha: string;   // ⚠️ En TS/Angular los Date se suelen manejar como string ISO desde el backend
  tipo: string;
  descripcion?: string;   
  costo?: number;         
  id_responsable: number;
  nombreResponsable: string;

  // 👇 Lista de detalles
  detalles: DetalleMantenimientoDto[];
}


export interface RegistroDetalleMantenimientoDto {
  // id_detalle: number;
  id_mantenimiento: number;
  id_bien_repuesto: number;
  // nombreRepuesto: string;  
  cantidad: number;
}

export interface RegistroMantenimientoDto {
  // id_mantenimiento: number;
  id_maquina: number;
  // nombreMaquina: string;
  fecha: string;   // ⚠️ En TS/Angular los Date se suelen manejar como string ISO desde el backend
  tipo: string; //veerificar
  descripcion?: string;   
  costo?: number;         
  id_responsable: number;
  // nombreResponsable: string;
    // 👇 Lista de detalles
  detalles: RegistroDetalleMantenimientoDto[];

}
