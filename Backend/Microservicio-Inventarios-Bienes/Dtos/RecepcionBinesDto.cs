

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
        public DateTime? Fecha { get; set; }   // viene de la tabla stock
        public string? TipoMovimiento { get; set; } // viene de la tabla Stock
        public string? CategoriaNombre { get; set; } // viene de la tabla categorias
        public string? Descripcion { get; set; }


        public string? Imagen { get; set; }
        public decimal? PrecioUnitario { get; set; }
        public string? Observacion { get; set; }


        public Guid IdLote { get; set; }
        public List<RecepcionBinesDto> Bienes { get; set; } = new();
        public int TotalRegistros { get; set; }

    }
    public class CreateRecepcionBinesDto
    {
        public string? Nombre { get; set; }
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public int? CantidadTotal { get; set; }
        public string? Unidad { get; set; }
        public DateTime? Fecha { get; set; }   // viene de la tabla stock
        public string? TipoMovimiento { get; set; } //viene de la tabla Stock
        public string? CategoriaNombre { get; set; } //viene de la tabla categorias
        public string? Descripcion { get; set; }
        public IFormFile? Foto { get; set; } // Archivo que se subirá
        public string? Imagen { get; set; }  // URL/ruta anterior (si no se sube nueva)
        public decimal? PrecioUnitario { get; set; }
        public string? Observacion { get; set; }
        public int IdCategoria { get; set; }
        public int IdAlmacen { get; set; }

        public List<int>? ListaCategorias { get; set; }

    }
    public class UpdateRecepcionBinesDto : CreateRecepcionBinesDto
    {
      
    }

    public class UrlDto
    {
        public string Url { get; set; } = string.Empty;
    }





}
