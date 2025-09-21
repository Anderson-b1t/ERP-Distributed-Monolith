namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class StockCampamentoDto
    {
        public int IdStockCampamento { get; set; }
        public int IdBienes { get; set; }
        public string NombreBien { get; set; } = string.Empty;
        public int IdAlmacen { get; set; }
        public string NombreAlmacen { get; set; } = string.Empty;
        public int Cantidad { get; set; }
        public DateTime FechaActualizacion { get; set; }
    }
}
