namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class CreateControlStockCategoriaDto
    {
        public int IdCategoria { get; set; }
        public int? IdAlmacen { get; set; }
        public int CantidadMinima { get; set; }
        public string UsuarioConfig { get; set; } = string.Empty;
    }

    public class UpdateControlStockCategoriaDto
    {
        public int IdControlStock { get; set; }
        public int CantidadMinima { get; set; }
        public string UsuarioConfig { get; set; } = string.Empty;
    }

    public class ControlStockCategoriaDto
    {
        public int IdControlStock { get; set; }
        public int IdCategoria { get; set; }
        public int? IdAlmacen { get; set; }
        public int CantidadMinima { get; set; }
        public DateTime FechaCreacion { get; set; }
        public string? UsuarioConfig { get; set; }
    }
}
