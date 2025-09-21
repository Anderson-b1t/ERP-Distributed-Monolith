namespace Microservicio_Inventarios_Bienes.Models
{
    public class StockCampamento
    {
        public int IdStockCampamento { get; set; }   
        public int IdBienes { get; set; }            
        public int IdAlmacen { get; set; }          
        public int Cantidad { get; set; }          
        public DateTime FechaActualizacion { get; set; } 
    }
}
