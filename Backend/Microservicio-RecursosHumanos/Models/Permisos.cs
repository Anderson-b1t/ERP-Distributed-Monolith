namespace Microservicio_RecursosHumanos.Models
{
    public class Permisos
    {
        public int IdPermiso { get; set; }
        public int IdEmpleado { get; set; }
        public string Tipo { get; set; } = null!;
        public DateTime FechaInicio { get; set; }
        public DateTime FechaFin { get; set; }
        public string Estado { get; set; } = "Pendiente";
    }
}
