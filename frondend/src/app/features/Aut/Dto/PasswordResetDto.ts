export interface PasswordResetDto {
  id: number;
  idUsuario: number;
  token: string;
  expiracion: string;  // se recibe como string ISO (ej: "2025-08-31T22:00:00")
  usado: boolean;
}
