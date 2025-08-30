namespace Microservicio_RecursosHumanos.Dtos
{
    // DTO para solicitar reseteo de contraseña
    public class PasswordResetDto
    {

        public string NombreUsuario { get; set; } = string.Empty;  // o email si lo tienes
    }
    // DTO para crear el token de reseteo
    public class PasswordResetCreateDto
    {
        public int IdUsuario { get; set; }
        public string Token { get; set; } = string.Empty;
        public DateTime Expiracion { get; set; }
    }

    // DTO para devolver info al front
    public class PasswordResetResponseDto
    {
        public string Token { get; set; } = string.Empty;
        public DateTime Expiracion { get; set; }
        public bool Usado { get; set; }
    }



}
