namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class TipoBienDto
    {
        public int Id_TipoBien { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
    }
    public class CreateTipoBienDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
    }
    public class UpdateTipoBienDto : CreateTipoBienDto
    {
        public int Id_TipoBien { get; set; }
    }

}
