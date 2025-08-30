namespace Microservicio_RecursosHumanos.Models
{
    public class EmpleadoSede
    {
        public int Id_Empleado { get; set; }

        public int Id_Sede { get; set; }

        public DateTime Fecha_Asignacion { get; set; } = DateTime.Now;

        public string Estado { get; set; } = "Activo";
    }

}
