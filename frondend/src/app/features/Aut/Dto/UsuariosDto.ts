export interface UsuariosDto {
  id_Usuario: number;
  id_Empleado: number;
  nombre_Usuario: string;
  contrasena: string;
  rol: string;             // 'Trabajador' o 'Administrador'
  id_Area?: number;        // opcional (nullable en C#)
  fecha_Creacion: string;  // en JSON llega como string ISO (ej: "2025-08-31T15:45:00")
  estado: string;
}
