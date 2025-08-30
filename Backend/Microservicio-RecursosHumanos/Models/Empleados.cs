namespace Microservicio_Inventarios_Bienes.Models
{
    public class Empleados
    {
        public int Id_Empleado { get; set; }

        public string Dni { get; set; } = string.Empty;

        public string Nombres { get; set; } = string.Empty;

        public string Apellidos { get; set; } = string.Empty;

        public string? Telefono { get; set; }

        public string? Direccion { get; set; }

        public string? Correo { get; set; }

        public DateTime? Fecha_Nacimiento { get; set; }


    }

}
