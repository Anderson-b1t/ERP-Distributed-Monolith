namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class HistorialAsignacionDto
    {
        public int IdHistorial { get; set; }
        public int IdAsignacionBien { get; set; }
        public int IdBienes { get; set; }
        public string? NombreBien { get; set; }
        public int IdEmpleado { get; set; }
        public string? NombreEmpleado { get; set; }
        public int IdAlmacen { get; set; }
        public int CantidadEntregada { get; set; }
        public DateTime FechaAsignacion { get; set; }
        public DateTime? FechaDevolucion { get; set; }  // puede ser null si aún no se devolvió
        public string? Observacion { get; set; }
        public string? NombreAlmacen { get; set; }
    }
}
