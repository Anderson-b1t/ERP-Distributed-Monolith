namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class EmpleadoSedeDto
    {
        public int Id_Empleado { get; set; }

        public int Id_Sede { get; set; }

        public DateTime Fecha_Asignacion { get; set; } = DateTime.Now;

        public string Estado { get; set; } = "Activo";
    }
    public class CreateEmpleadoSedeDto
    {
        public int Id_Empleado { get; set; }

        public int Id_Sede { get; set; }

        public DateTime? Fecha_Asignacion { get; set; }

        public string? Estado { get; set; }
    }
    public class UpdateEmpleadoSedeDto : CreateEmpleadoSedeDto
    {
        public int Id_EmpleadoSede { get; set; }
    }



}
