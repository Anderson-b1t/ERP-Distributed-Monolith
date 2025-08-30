namespace Microservicio_RecursosHumanos.Models
{
    public class PasswordResets
    {
        public int Id { get; set; }
        public int IdUsuario { get; set; }
        public string Token { get; set; } = string.Empty;
        public DateTime Expiracion { get; set; }
        public bool Usado { get; set; } = false;

    }
}
