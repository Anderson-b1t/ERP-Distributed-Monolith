namespace Microservicio_Inventarios_Bienes.Models
{
    public class Categoria
    {
        public int IdCategoria { get; set; }
        public string Nombre { get; set; } = null!;
        public string? Descripcion { get; set; }
        public int? id_tipo_bien { get; set; }

        public List<Bienes>? Bienes { get; set; } = new();
    }
}
