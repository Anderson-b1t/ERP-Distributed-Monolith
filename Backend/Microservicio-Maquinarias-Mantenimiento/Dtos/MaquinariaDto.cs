namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class MaquinariaDto
    {
        //cuando haces un get no se requiere el id de la categoria
        public int Id_Bienes { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; } = string.Empty;
        public string? Codigo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public byte[]? Imagen { get; set; }   // Para frontend más fácil de usar
        public string? ImagenBase64 { get; set; }


    }

    public class PaginacionRespuesta<T>
    {
        public List<T> Registros { get; set; } = new();
        public int Total { get; set; }
    }
}
