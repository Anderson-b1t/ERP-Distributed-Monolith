namespace MicroservicioAuth.Dto
{
    public class LoguinRequestDto
    {
        public string NombreUsuario { get; set; } = null!;
        public string Contrasena { get; set; } = null!;
    }

    public class LoguinResponseDto
    {
        public int IdUsuario { get; set; }
        public string NombreUsuario { get; set; } = null!;
        public string Rol { get; set; } = null!;
        public int IdEmpleado { get; set; }
        public int? IdArea { get; set; } 

        public string Token { get; set; } = null!;

        public int? IdAlmacen { get; set; } 

    }

   
}
