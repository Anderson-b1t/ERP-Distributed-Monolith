namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class HistorialBienesDto
    {
        public int IdHistorial { get; set; }
        public int IdBien { get; set; }
        public string Operacion { get; set; } = string.Empty;
        public string? Campo { get; set; }
        public string? ValorAnterior { get; set; }
        public string? ValorNuevo { get; set; }
        public DateTime Fecha { get; set; }
        public string? Usuario { get; set; }
        public int? Diferencia { get; set; }
        public int? StockActual { get; set; }
        public int? IdEmpleado { get; set; }
        public int? IdArea { get; set; }
        public int? IdAlmacen { get; set; }
    }
}
