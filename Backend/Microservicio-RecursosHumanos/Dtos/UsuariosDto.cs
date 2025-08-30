namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class UsuariosDto
    {
        public int Id_Usuario { get; set; }

        public int Id_Empleado { get; set; }

        public string Nombre_Usuario { get; set; } = string.Empty;

        public string Contrasena { get; set; } = string.Empty;

        public string Rol { get; set; } = string.Empty;  // 'Trabajador' o 'Administrador'

        public int? Id_Area { get; set; }

        public DateTime Fecha_Creacion { get; set; }

        public string Estado { get; set; } = "Activo";
    }
    public class CreateUsuarioDto
    {
        public int Id_Empleado { get; set; }

        public string Nombre_Usuario { get; set; } = string.Empty;

        public string Contrasena { get; set; } = string.Empty;

        public string Rol { get; set; } = string.Empty;

        public int? Id_Area { get; set; }

        public DateTime Fecha_Creacion { get; set; } = DateTime.Now;

        public string Estado { get; set; } = "Activo";
    }

    public class UpdateUsuarioDto : CreateUsuarioDto
    {
        public int Id_Usuario { get; set; }
    }

}
