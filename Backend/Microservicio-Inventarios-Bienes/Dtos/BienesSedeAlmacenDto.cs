namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class BienesSedeAlmacenDto
    {

        public int IdBsa { get; set; }
        public int IdBienes { get; set; }
        public int IdAlmacen { get; set; }
        public int Cantidad { get; set; }
        public DateTime FechaAsignacion { get; set; }
        public string Estado { get; set; } = "Activo";
    }

    // DTO para crear un nuevo registro
    public class CreateBienesSedeAlmacenDto
    {
        public int IdBienes { get; set; }
        public int IdAlmacen { get; set; }
        public int Cantidad { get; set; }
        public DateTime? FechaAsignacion { get; set; } = DateTime.Now;
        public string Estado { get; set; } = "Activo";
    }

    // DTO para actualizar un registro existente
    public class UpdateBienesSedeAlmacenDto : CreateBienesSedeAlmacenDto
    {
        public int IdBsa { get; set; } // Para identificar qué registro actualizar
    }
}