namespace Microservicio_Infraestructura.Models
{
    public class Almacen
    {
        public int Id_Almacen { get; set; }
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public string? Ubicacion { get; set; }
        public string? Estado { get; set; }
    }
}
