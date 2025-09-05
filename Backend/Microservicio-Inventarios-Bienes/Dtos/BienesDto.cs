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
        public string? Descripcion { get; set; }
        public byte[]? Imagen { get; set; }
        // Relación con otras tablas
        public int IdAlmacen { get; set; }
        public string? Usuario { get; set; }


    }

    ///cuando haces un post si se requiere el id de la categoria
    public class CreateBienesDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; } = string.Empty;
        public string? Codigo { get; set; } = string.Empty;
        public string? Unidad { get; set; } = string.Empty;
        public int? Id_Categoria { get; set; }
        public string? Descripcion { get; set; }
        public byte[]? Imagen { get; set; }

        // 👉 Relación con otras tablas
        public int IdAlmacen { get; set; }
        public string? Usuario { get; set; }

    }

    //ya para el update se usa el mismo dto del create se maneja mejor asi para evitar confusiones

    public class UpdateBienesDto : CreateBienesDto
    {
   
    }

}
