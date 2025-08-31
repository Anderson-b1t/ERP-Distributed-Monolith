namespace MicroservicioAuth.Dto
{
    public class LoginLogDto
    {
        public int IdUsuario { get; set; }
        public DateTime FechaLogin { get; set; }
        public bool Exito { get; set; }
        public string? Ip { get; set; }
    }
}
