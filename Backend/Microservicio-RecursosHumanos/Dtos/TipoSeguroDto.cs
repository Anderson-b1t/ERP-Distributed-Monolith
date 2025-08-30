namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class TipoSeguroDto
    {
        public int Id_Tipo_Seguro { get; set; }

        public string Nombre { get; set; } = string.Empty;

        public string? Descripcion { get; set; }

        public decimal? Porcentaje { get; set; }

        public bool Obligatorio { get; set; } = true;
    }
    public class CreateTipoSeguroDto
    {
        public string Nombre { get; set; } = string.Empty;

        public string? Descripcion { get; set; }

        public decimal? Porcentaje { get; set; }

        public bool Obligatorio { get; set; } = true;
    }
    public class UpdateTipoSeguroDto : CreateTipoSeguroDto
    {
        public int Id_Tipo_Seguro { get; set; }
    }


}
