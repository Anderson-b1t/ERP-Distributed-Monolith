namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class AsignarBienDto
    {
        public int Id_AsignacionBien { get; set; }
        public int Id_Bienes { get; set; }
        public int Id_Empleado { get; set; }
        public int Id_Almacen { get; set; }
        public int CantidadEntregada { get; set; }
        public DateTime FechaAsignacion { get; set; }
        public DateTime? FechaDevolucion { get; set; }
    }
    // DTO para crear/actualizar
    public class CreateAsignarBienDto
    {
        public int Id_Bienes { get; set; }
        public int Id_Empleado { get; set; }
        public int Id_Almacen { get; set; }
        public int CantidadEntregada { get; set; }
        public DateTime FechaAsignacion { get; set; }
        public DateTime? FechaDevolucion { get; set; }
    }
    public class UpdateAsignarBienDto : CreateAsignarBienDto
    {
        public int Id_AsignacionBien { get; set; }
    }
}
