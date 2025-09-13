namespace Microservicio_Infraestructura.Models
{
    public class Local
    {
        public int Id_Local { get; set; }
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public string? Direccion { get; set; }
        public string? Estado { get; set; }
    }
}
