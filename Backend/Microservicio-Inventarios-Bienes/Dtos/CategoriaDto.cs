using Microservicio_Inventarios_Bienes.DTOs;

namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class CategoriaDto
    {
        public int Id_Categoria { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;

        public int? Id_TipoBien { get; set; }   

    }

    public class CreateCategoriaDto
    {    
        public string Nombre { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;

        public int? Id_TipoBien { get; set; }   // FK
   
    }
    public class UpdateCategoriaDto : CreateCategoriaDto
    {
      
    }
}
