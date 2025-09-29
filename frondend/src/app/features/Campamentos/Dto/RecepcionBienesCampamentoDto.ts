// recepcion-bienes.model.ts

export interface RecepcionBienesCampamento {
  idRecepcion: number;
  idBsa: number;
  idEmpleado: number;
  cantidadAsignada: number;
  cantidadRecibida?: number; // opcional
  observacion?: string; // opcional
  fechaEntrega: string; // Date como string ISO
  fechaConfirmacion?: string; // opcional
  estado: 'Pendiente' | 'Confirmado';

  // campos opcionales para mostrar info
  nombreBien?: string;
  nombreAlmacen?: string;
  observacionRecepcion?: string;
}

export interface ConfirmarRecepcion {
  idRecepcion: number;
  cantidadRecibida: number;
  observacionRecepcion?: string;
}
