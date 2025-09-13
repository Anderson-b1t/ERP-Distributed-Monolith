// 🔹 Equivalente a EmpleadosDto
export interface EmpleadosDto {
  id_Empleado: number;   // en TS las propiedades suelen ir en camelCase, pero debe coincidir con tu JSON
  dni: string;
  nombres: string;
  apellidos: string;
  telefono?: string;
  direccion?: string;
  correo?: string;
  fecha_Nacimiento?: string; // Usamos string porque vendrá como ISO desde la API
  fotoUrl?: string|null;
}

// 🔹 Equivalente a CreateEmpleadoDto
export interface CreateEmpleadoDto {
  dni: string;
  nombres: string;
  apellidos: string;
  telefono?: string;
  direccion?: string;
  correo?: string;
  fecha_Nacimiento?: string; // igual string
  fotoUrl?: string;
}

// 🔹 Equivalente a UpdateEmpleadoDto
export interface UpdateEmpleadoDto extends CreateEmpleadoDto {
  // aquí no necesitas nada extra porque en backend hereda igual
}
