export interface LoginRequestDto {
  nombreUsuario: string;
  contrasena: string;
}

export interface LoginResponseDto {
  idUsuario: number;
  nombreUsuario: string;
  rol: string;
  token: string;
  idAlmacen: number;
}