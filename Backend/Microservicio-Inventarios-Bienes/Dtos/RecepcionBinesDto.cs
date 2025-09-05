using Microservicio_Inventarios_Bienes.Models;

namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class RecepcionBinesDto
    {
        public int Id_Bienes { get; set; }
        public string? Nombre { get; set; }
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public int? CantidadTotal { get; set; }
        public string? Unidad { get; set; }
        public DateTime Fecha { get; set; }   // viene de la tabla stock
        public string? TipoMovimiento { get; set; } // viene de la tabla Stock
        public string? CategoriaNombre { get; set; } // viene de la tabla categorias
        public string? Descripcion { get; set; }

        // Imagen como byte[]
        public byte[]? Imagen { get; set; }

        // Imagen como base64 (para Angular)
        public string? ImagenBase64 { get; set; }




    }
    public class CreateRecepcionBinesDto
    {
        public string? Nombre { get; set; }
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public int? CantidadTotal { get; set; }
        public string? Unidad { get; set; }
        public DateTime Fecha { get; set; }   // viene de la tabla stock
        public string? TipoMovimiento { get; set; } //viene de la tabla Stock
        public string? CategoriaNombre { get; set; } //viene de la tabla categorias
        public string? Descripcion { get; set; }
        public string? ImagenBase64 { get; set; }
        public byte[]? Imagen { get; set; }
        public int IdCategoria { get; set; }
        public int IdAlmacen { get; set; }

    }
    public class UpdateRecepcionBinesDto : CreateRecepcionBinesDto
    {
      
    }




}
