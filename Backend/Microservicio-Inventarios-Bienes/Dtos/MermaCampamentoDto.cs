namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class MermaCampamentoDto
    {
        public int IdMerma { get; set; }
        public int IdRecepcion { get; set; }
        public int IdBsa { get; set; }
        public int IdBienes { get; set; }
        public int IdAlmacen { get; set; }
        public int CantidadAsignada { get; set; }
        public int CantidadRecibida { get; set; }
        public int CantidadFaltante { get; set; }
        public DateTime FechaRegistro { get; set; }
        public string? Usuario { get; set; }
        public string? Observacion { get; set; }
        public string? NombreBien { get; set; }

        public string? NombreAlmacen { get; set; }

    }
}
