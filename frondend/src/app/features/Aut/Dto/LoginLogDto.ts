export interface LoginLogDto {
  idLog: number;
  idUsuario: number;
  fechaLogin: string;   // en JSON llega como string ISO (ej: "2025-08-31T22:00:00")
  exito: boolean;
  ip?: string;        
}
