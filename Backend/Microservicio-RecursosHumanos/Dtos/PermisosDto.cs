namespace Microservicio_RecursosHumanos.Dtos
{
    public class PermisosDto
    {
        public int IdPermiso { get; set; }
        public int IdEmpleado { get; set; }
        public string Tipo { get; set; } = null!;
        public DateTime FechaInicio { get; set; }
        public DateTime FechaFin { get; set; }
        public string Estado { get; set; } = null!;
    }

    public class CreatePermisoDto
    {
        public int IdEmpleado { get; set; }
        public string Tipo { get; set; } = null!;
        public DateTime FechaInicio { get; set; }
        public DateTime FechaFin { get; set; }
    }
    public class UpdatePermisoDto : CreatePermisoDto
    {
        public int IdPermiso { get; set; }
        public string Estado { get; set; } = null!;
    }
}
