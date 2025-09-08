namespace Microservicio_Inventarios_Bienes.Models
{
    public class Bienes
    {
        public int IdBienes { get; set; }
        public string Nombre { get; set; } = null!;
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public string? Unidad { get; set; }
        public int? IdCategoria { get; set; }
        public string? Descripcion { get; set; }
        public string? Imagen { get; set; }

     
    }
}
