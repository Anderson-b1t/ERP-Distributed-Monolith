namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class HistorialBienesDto
    {
        public int Id_Historial { get; set; }
        public int Id_Bien { get; set; }
        public string Operacion { get; set; } = string.Empty;
        public string? Campo { get; set; }
        public string? ValorAnterior { get; set; }
        public string? ValorNuevo { get; set; }
        public DateTime Fecha { get; set; }
        public string? Usuario { get; set; }
        public int? Diferencia { get; set; }
        public int? StockActual { get; set; }
        public int? Id_Empleado { get; set; }
        public int? Id_Area { get; set; }
        public int? Id_Almacen { get; set; }
    }
}
