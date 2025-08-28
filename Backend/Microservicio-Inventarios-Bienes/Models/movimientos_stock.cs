namespace Microservicio_Inventarios_Bienes.Models
{
    public class MovimientosStock
    {
        public int IdMovimiento { get; set; }
        public int IdBienes { get; set; }
        public int IdAlmacen { get; set; }
        public int Cantidad { get; set; }
        public string TipoMovimiento { get; set; } = null!;
        public DateTime Fecha { get; set; }
        public string? Observaciones { get; set; }
    }
}
