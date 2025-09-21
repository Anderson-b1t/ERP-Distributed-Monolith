export interface PedidosBienesDto {
  idPedido: number;
  idBienes: number;                  
  nombreBien: string;                
  idAlmacenSolicitante: number;      
  nombreAlmacenSolicitante: string;  
  idAlmacenCentral: number;         
  idUsuarioSolicitante: number;    
  idUsuarioRespuesta?: number;      
  cantidadSolicitada: number;
  cantidadAprobada?: number;        
  observacion?: string;             
  estado: string;
  fechaSolicitud: string;         
  fechaRespuesta?: string;           
  leido: boolean;
}
