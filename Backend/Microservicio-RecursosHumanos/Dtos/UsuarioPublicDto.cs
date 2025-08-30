namespace Microservicio_RecursosHumanos.Dtos
{
    public class UsuarioPublicDto
    {
        public int Id_Usuario { get; set; }

        public string Nombre_Usuario { get; set; } = string.Empty;

        public string Rol { get; set; } = string.Empty;

        public string Estado { get; set; } = "Activo";

        public DateTime Fecha_Creacion { get; set; }
    }


}
