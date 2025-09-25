namespace Microservicio_Inventarios_Bienes.Models
{
    public class Stock
    {
        public int IdStock { get; set; }
        public int IdBienes { get; set; }
        public int IdAlmacen { get; set; }
        public int Cantidad { get; set; }
        public DateTime Fecha { get; set; }
        public string TipoMovimiento { get; set; } = null!;
        public decimal? PrecioUnitario { get; set; }
        public string? Observacion { get; set; }
    }
}
