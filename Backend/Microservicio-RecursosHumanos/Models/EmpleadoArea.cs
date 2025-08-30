namespace Microservicio_RecursosHumanos.Models
{
    public class EmpleadoArea
    {
        public int Id_Empleado_Area { get; set; }

        public int Id_Empleado { get; set; }

        public int Id_Area { get; set; }

        public DateTime Fecha_Asignacion { get; set; } = DateTime.Now;

        public string Estado { get; set; } = "Activo";
    }

}
