namespace Microservicio_Inventarios_Bienes.Models
{
    public class PedidosBienes
    {
        public int IdPedido { get; set; }
        public int IdBienes { get; set; }                 
        public int IdAlmacenSolicitante { get; set; }      
        public int IdAlmacenCentral { get; set; }          
        public int IdUsuarioSolicitante { get; set; }     
        public int? IdUsuarioRespuesta { get; set; }      
        public int CantidadSolicitada { get; set; }
        public int? CantidadAprobada { get; set; }
        public string? Observacion { get; set; }          
        public string? Estado { get; set; }               
        public DateTime FechaSolicitud { get; set; }
        public DateTime? FechaRespuesta { get; set; }
        public bool Leido { get; set; }
    }
}
