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
        public string? Observacion { get; set; }

        public string? NombreBien { get; set; }
        public string? NombreEmpleado { get; set; }
        public string? DniEmpleado { get; set; }
        public string? NombreAlmacen { get; set; }

        public int TotalCount { get; set; } // Para paginación
    }
    // DTO para crear/actualizar
    public class CreateAsignarBienDto
    {
  
        public int IdBienes { get; set; }
        public int IdEmpleado { get; set; }
        public int? IdAlmacen { get; set; }
        public int CantidadEntregada { get; set; }
        public DateTime FechaAsignacion { get; set; }
        public DateTime? FechaDevolucion { get; set; }
        public string? Observacion { get; set; }
    }
    public class UpdateAsignarBienDto : CreateAsignarBienDto
    {
      
    }


    public class TransferirBienesDto
    {
        public int IdAlmacenOrigen { get; set; }   // Origen
        public int IdAlmacenDestino { get; set; }  // Destino
        public int IdEmpleado { get; set; }        // 🔹 agregar
        public List<BienCantidadDto> Bienes { get; set; } = new List<BienCantidadDto>();
    }


    public class BienCantidadDto
    {
        public int IdBien { get; set; }
        public int Cantidad { get; set; }
        public string? Observacion { get; set; }
    }

    public class PagedResponse<T>
    {
        public IEnumerable<T> Data { get; set; } = new List<T>();
        public int Total { get; set; }
    }





}
