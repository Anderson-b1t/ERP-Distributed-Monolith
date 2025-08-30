namespace Microservicio_Inventarios_Bienes.Models
{
    public class TipoSeguro
    {
        public int Id_Tipo_Seguro { get; set; }

        public string Nombre { get; set; } = string.Empty;

        public string? Descripcion { get; set; }

        public decimal? Porcentaje { get; set; }

        public bool Obligatorio { get; set; } = true;
    }

}
