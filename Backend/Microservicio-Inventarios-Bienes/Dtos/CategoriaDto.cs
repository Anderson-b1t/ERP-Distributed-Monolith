using Microservicio_Inventarios_Bienes.DTOs;

namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class CategoriaDto
    {
        public int Id_Categoria { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
    }

    public class CreateCategoriaDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
    }
    public class UpdateCategoriaDto : CreateCategoriaDto
    {
        public int Id_Categoria { get; set; }
    }
}
