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


    public class TransferirBienesDto
    {
        public int IdAlmacenOrigen { get; set; }   //  Origen
        public int IdAlmacenDestino { get; set; }  //  Destino
        public List<BienCantidadDto> Bienes { get; set; } = new List<BienCantidadDto>();
    }

    public class BienCantidadDto
    {
        public int IdBien { get; set; }
        public int Cantidad { get; set; }
    }




}
