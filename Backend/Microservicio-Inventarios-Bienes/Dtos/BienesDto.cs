namespace Microservicio_Inventarios_Bienes.DTOs
{
    public class BienesDto
    {
        //cuando haces un get no se requiere el id de la categoria
        public int Id_Bienes { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; } = string.Empty;
        public string? Codigo { get; set; } = string.Empty;
        public string? Unidad { get; set; } = string.Empty;
        public int? Id_Categoria { get; set; }
        public string? CategoriaNombre { get; set; }
        public string? Descripcion { get; set; }
        public byte[]? Imagen { get; set; }   // Para frontend más fácil de usar

        // Información del tipo de bien
        public int? Id_TipoBien { get; set; }
        public string? TipoBienNombre { get; set; }
        public string? ImagenBase64 { get; set; }

        // Opcional: cantidad total desde Stock
        public int? CantidadTotal { get; set; }
    }

    ///cuando haces un post si se requiere el id de la categoria
    public class CreateBienesDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string Marca { get; set; } = string.Empty;
        public string Codigo { get; set; } = string.Empty;
        public int CantidadTotal { get; set; }
        public string Unidad { get; set; } = string.Empty;
        public int Id_Categoria { get; set; }             // Necesario al crear
        public int? Id_TipoBien { get; set; }            // Tipo de bien al crear
        public string? Descripcion { get; set; }
        public byte[]? Imagen { get; set; }
    }

    //ya para el update se usa el mismo dto del create se maneja mejor asi para evitar confusiones

    public class UpdateBienesDto : CreateBienesDto
    {
   
    }

}
