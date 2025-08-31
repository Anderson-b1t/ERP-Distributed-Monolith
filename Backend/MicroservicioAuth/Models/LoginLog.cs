namespace MicroservicioAuth.Models
{
    public class LoginLog
    {
        public int IdLog { get; set; }
        public int IdUsuario { get; set; }
        public DateTime FechaLogin { get; set; } = DateTime.Now;
        public bool Exito { get; set; }
        public string? Ip { get; set; }
    }
}
