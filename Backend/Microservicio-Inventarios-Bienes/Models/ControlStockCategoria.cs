namespace Microservicio_Inventarios_Bienes.Models
{
    public class ControlStockCategoria
    {
        public int IdControlStock { get; set; }      
        public int IdCategoria { get; set; }        
        public int? IdAlmacen { get; set; }         
        public int CantidadMinima { get; set; }      
        public DateTime FechaCreacion { get; set; } 
        public string? UsuarioConfig { get; set; }   
    }
}
