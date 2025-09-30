namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class StockHistorialDto
    {
        public int IdHistorial { get; set; }
        public int IdStock { get; set; }
        public int IdBienes { get; set; }
        public int IdAlmacen { get; set; }
        public int Cantidad { get; set; }
        public string TipoMovimiento { get; set; } = string.Empty;
        public decimal? PrecioUnitario { get; set; }
        public string? Observacion { get; set; }
        public string Usuario { get; set; } = string.Empty;
        public DateTime FechaMovimiento { get; set; }
        public decimal? PrecioUnitarioAnterior { get; set; }
        public decimal? PrecioUnitarioNuevo { get; set; }

        public string? NombreBien { get; set; }
        public string? NombreAlmacen { get; set; }
    }
}
