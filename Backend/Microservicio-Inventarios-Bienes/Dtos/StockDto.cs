namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class StockDto
    {
        public int Id_Stock { get; set; }
        public int Id_Bienes { get; set; }
        public int Id_Almacen { get; set; }
        public int Cantidad { get; set; }
        public DateTime Fecha { get; set; }
        public string TipoMovimiento { get; set; } = string.Empty;
    }
    public class CreateStockDto
    {
        public int Id_Bienes { get; set; }
        public int Id_Almacen { get; set; }
        public int Cantidad { get; set; }
        public string Tipo_Movimiento { get; set; } = string.Empty; // 'Ingreso' o 'Salida'
    }
    public class UpdateStockDto : CreateStockDto
    {
        public int CantidadMovimiento { get; set; }
    }
}
