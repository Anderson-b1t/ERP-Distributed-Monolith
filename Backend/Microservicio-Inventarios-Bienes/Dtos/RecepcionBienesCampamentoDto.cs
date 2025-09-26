namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class RecepcionBienesCampamentoDto
    {
        public int IdRecepcion { get; set; }
        public int IdBsa { get; set; }
        public int IdEmpleado { get; set; }
        public int CantidadAsignada { get; set; }
        public int? CantidadRecibida { get; set; }
        public string? Observacion { get; set; }
        public string? ObservacionRecepcion { get; set; }
        public DateTime FechaEntrega { get; set; }
        public DateTime? FechaConfirmacion { get; set; }
        public string Estado { get; set; } = "Pendiente";

        // opcionales para mostrar más info
        public string? NombreBien { get; set; }
        public string? NombreAlmacen { get; set; }

    }

    public class ConfirmarRecepcionDto
    {
        public int IdRecepcion { get; set; }
        public int CantidadRecibida { get; set; }
        public string? Observacion { get; set; }

        public string? ObservacionRecepcion { get; set; }
    }
}