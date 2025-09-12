namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class BienImagen
    {
        public int Id { get; set; }
        public string? CodigoBien { get; set; }       // Código del bien
        public string? NombreArchivo { get; set; }    // Nombre del archivo de imagen
        public string? UrlImagen { get; set; }        // URL de la imagen
        public DateTime FechaAsociacion { get; set; }
        public bool Activa { get; set; }             // true si es la imagen actual
    }

    public class AsociarImagenDto
    {
        public string? CodigoBien { get; set; }
        public string? NombreArchivo { get; set; }
        public string? UrlImagen { get; set; }
    }

}
