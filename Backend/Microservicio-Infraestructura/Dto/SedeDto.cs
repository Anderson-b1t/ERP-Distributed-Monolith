namespace Microservicio_Infraestructura.Dto
{
    public class SedeDto
    {
        public int IdSede { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public int IdTipoSede { get; set; }
        public string? Direccion { get; set; }
        public DateTime? FechaApertura { get; set; }
        public DateTime? FechaInicio { get; set; }
        public DateTime? FechaFin { get; set; }
        public string TipoSedeNombre { get; set; } = string.Empty;

    }

    public class CreateSedeDto
    {
        public string Nombre { get; set; } = string.Empty;
        public int IdTipoSede { get; set; }
        public string? Direccion { get; set; }
        public DateTime? FechaApertura { get; set; }
        public DateTime? FechaInicio { get; set; }
        public DateTime? FechaFin { get; set; }
       
    }

    public class UpdateSedeDto : CreateSedeDto
    {
        public int IdSede { get; set; } // Para identificar qué sede actualizar
    }

}