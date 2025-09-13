namespace Microservicio_Infraestructura.Models
{
    public class Sede
    {
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public int Id_Tipo_Sede { get; set; }
      
        public string? Direccion { get; set; }
        public DateTime? Fecha_Apertura { get; set; }
        public DateTime? Fecha_Inicio { get; set; }
        public DateTime? Fecha_Fin { get; set; }
    }
}
