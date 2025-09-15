namespace Microservicio_Infraestructura.Models
{
    public class Sede
    {
        public int IdSede { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public int IdTipoSede { get; set; }
        public string? Direccion { get; set; }
        public DateTime? FechaApertura { get; set; }
        public DateTime? FechaInicio { get; set; }
        public DateTime? FechaFin { get; set; }
       

    }
}
