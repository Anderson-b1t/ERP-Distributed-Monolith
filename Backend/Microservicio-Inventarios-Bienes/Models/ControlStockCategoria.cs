namespace Microservicio_Inventarios_Bienes.Models
{
    public class ControlStockCategoria
    {
        public int IdControlStock { get; set; }
        public int? IdAlmacen { get; set; }
        public int CantidadMinima { get; set; }

        // Esta propiedad mapea directamente la columna en la DB (JSON string)
        public string? ListaCategoriasJson { get; set; }

        public DateTime FechaCreacion { get; set; }
    }
}
