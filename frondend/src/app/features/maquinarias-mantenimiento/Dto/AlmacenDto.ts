export interface AlmacenDto {
  idAlmacen: number;
  idSede: number;
  nombre: string;
  ubicacion?: string;
  estado?: string;

  // Datos de sede
  nombreSede: string;
  idTipoSede: number;
  direccionSede: string;
  fechaApertura: string; // se maneja como string al venir del backend (ISO date)

  // Datos de tipo sede
  nombreTipoSede: string;
}
