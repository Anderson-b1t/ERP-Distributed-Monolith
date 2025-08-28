namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class MovimientosStockDto
    {
        public int Id_Movimiento { get; set; }
        public int Id_Bienes { get; set; }
        public int Id_Almacen { get; set; }
        public int Cantidad { get; set; }
        public string TipoMovimiento { get; set; } = string.Empty;
        public DateTime Fecha { get; set; }
        public string? Observaciones { get; set; }
    }

    public class CreateMovimientosStockDto
    {
        public int Id_Bienes { get; set; }
        public int Id_Almacen { get; set; }
        public int Cantidad { get; set; }
        public string Tipo_Movimiento { get; set; } = string.Empty; // 'Ingreso' o 'Salida'
        public string? Observaciones { get; set; }
    }
    public class UpdateMovimientosStockDto : CreateMovimientosStockDto
    {
        public int Id_Movimiento { get; set; }
    }
}
