export interface EmpleadosDto {
  id_Empleado: number;
  dni: string;
  nombres: string;
  apellidos: string;
  telefono?: string;
  direccion?: string;
  correo?: string;
  fecha_Nacimiento?: string; 
  fotoUrl?: string;
}
