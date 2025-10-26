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

    public class AsignarMaquinaDto
    {
        public int Id_Asignacion_Bien { get; set; }
        public int Id_Bienes { get; set; }
        public int Id_Empleado { get; set; }
        public int Id_Almacen { get; set; }
        public int Cantidad_Entregada { get; set; }
        public DateTime Fecha_Asignacion { get; set; }
        public DateTime? Fecha_Devolucion { get; set; } // nullable
        public string? Observacion { get; set; }
    }
    public class CrearAsignarMaquinaDto
    {
        public int Id_Bienes { get; set; }
        public int Id_Empleado { get; set; }
        public int Id_Almacen { get; set; }
        public int Cantidad_Entregada { get; set; }
        public DateTime Fecha_Asignacion { get; set; }
        public DateTime? Fecha_Devolucion { get; set; }
        public string? Observacion { get; set; }
    }
}
