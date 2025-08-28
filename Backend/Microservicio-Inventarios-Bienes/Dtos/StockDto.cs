namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class StockDto
    {
        public int Id_Stock { get; set; }
        public int Id_Bienes { get; set; }
        public int Id_Almacen { get; set; }
        public int Cantidad { get; set; }
    }
    public class CreateStockDto
    {
        public int Id_Bienes { get; set; }
        public int Id_Almacen { get; set; }
        public int Cantidad { get; set; }
    }
    public class UpdateStockDto : CreateStockDto
    {
        public int Id_Stock { get; set; }
    }
}
