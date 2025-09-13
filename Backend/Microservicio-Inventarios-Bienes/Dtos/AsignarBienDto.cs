namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class AsignarBienDto
    {
        public int IdAsignacionBien { get; set; }
        public int IdBienes { get; set; }
        public int IdEmpleado { get; set; }
        public int IdAlmacen { get; set; }
        public int CantidadEntregada { get; set; }
        public DateTime FechaAsignacion { get; set; }
        public DateTime? FechaDevolucion { get; set; }
    }
    // DTO para crear/actualizar
    public class CreateAsignarBienDto
    {
  
        public int IdBienes { get; set; }
        public int IdEmpleado { get; set; }
        public int IdAlmacen { get; set; }
        public int CantidadEntregada { get; set; }
        public DateTime FechaAsignacion { get; set; }
        public DateTime? FechaDevolucion { get; set; }
    }
    public class UpdateAsignarBienDto : CreateAsignarBienDto
    {
      
    }
}
