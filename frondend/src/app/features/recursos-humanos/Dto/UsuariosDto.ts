// usuarios.dto.ts

export interface UsuariosDto {
  id_Usuario: number;
  id_Empleado: number;
  nombre_Usuario: string;
  contrasena: string;
  rol: string; // 'Trabajador' o 'Administrador'
  id_Area?: number; // opcional
  fecha_Creacion: Date;
  estado: string; // por defecto "Activo"
}

export interface CreateUsuarioDto {
  id_Empleado: number;
  nombre_Usuario: string;
  contrasena: string;
  rol: string;
  id_Area?: number;
  fecha_Creacion: Date; // Angular también soporta tipo Date
  estado: string;
}

export interface UpdateUsuarioDto extends CreateUsuarioDto {

}
