import { EmpleadosDto } from "./EmpleadosDto";

export interface UsuariosDto {
  id_Usuario: number;
  id_Empleado: number;
  nombre_Usuario: string;
  contrasena: string;
  rol: string;
  id_Area?: number;
  idAlmacen?: number;
  fecha_Creacion: string;
  estado: string;
empleado?: EmpleadosDto;
}
