namespace Microservicio_Inventarios_Bienes.Models
{
    public class AsignarBien
    {
        public int IdAsignacionBien { get; set; }
        public int IdBienes { get; set; }
        public int IdEmpleado { get; set; }
        public int IdAlmacen { get; set; }
        public int CantidadEntregada { get; set; }
        public DateTime FechaAsignacion { get; set; }
        public DateTime? FechaDevolucion { get; set; }
        public string? Observacion { get; set; }
    }
}
