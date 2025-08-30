namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class EmpleadoAreaDto
    {
        public int Id_Empleado_Area { get; set; }

        public int Id_Empleado { get; set; }

        public int Id_Area { get; set; }

        public DateTime Fecha_Asignacion { get; set; } = DateTime.Now;

        public string Estado { get; set; } = "Activo";
    }
    public class CreateEmpleadoAreaDto
    {
        public int Id_Empleado { get; set; }

        public int Id_Area { get; set; }

        public DateTime? Fecha_Asignacion { get; set; }

        public string? Estado { get; set; }
    }
    public class UpdateEmpleadoAreaDto : CreateEmpleadoAreaDto
    {
        public int Id_Empleado_Area { get; set; }
    }


}
