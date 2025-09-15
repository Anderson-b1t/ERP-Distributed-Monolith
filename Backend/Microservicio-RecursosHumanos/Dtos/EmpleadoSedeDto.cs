namespace Microservicio_RecursosHumanos.Dtos
{
    public class EmpleadoSedeDto
    {
        public int IdEmpleado { get; set; }
        public int IdSede { get; set; }
        public DateTime FechaAsignacion { get; set; } = DateTime.Now;
        public string Estado { get; set; } = "Activo";
    }

    public class CreateEmpleadoSedeDto
    {
        public int IdEmpleado { get; set; } // necesario para la PK
        public int IdSede { get; set; }
        public DateTime FechaAsignacion { get; set; } = DateTime.Now;
        public string Estado { get; set; } = "Activo";
    }

    public class UpdateEmpleadoSedeDto
    {
        public DateTime FechaAsignacion { get; set; } = DateTime.Now;
        public string Estado { get; set; } = "Activo";
    }
}
