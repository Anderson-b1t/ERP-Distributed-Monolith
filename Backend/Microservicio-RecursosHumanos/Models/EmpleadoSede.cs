namespace Microservicio_RecursosHumanos.Models
{
    public class EmpleadoSede
    {
        public int IdEmpleado { get; set; }  
        public int IdSede { get; set; }      
        public DateTime FechaAsignacion { get; set; } = DateTime.Now;
        public string Estado { get; set; } = "Activo";

    }
}
