// usuario-almacen.dto.ts

export interface UsuarioAlmacenDto {
  idUsuario: number;
  idAlmacen: number;
}

export interface CrearUsuarioAlmacenRequest {
  idUsuario: number;
  idAlmacen: number;
}

export interface ActualizarUsuarioAlmacenRequest {
  idAlmacen: number;
}
