namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class MaquinariaDto
    {
        //cuando haces un get no se requiere el id de la categoria
        public int id_bienes { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; } = string.Empty;
        public string? Codigo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string? Imagen { get; set; }

        // 🆕 Nuevo campo para indicar si está asignado
        public bool EstaAsignado { get; set; }

    }

    public class PaginacionRespuesta<T>
    {
        public List<T> Registros { get; set; } = new();
        public int Total { get; set; }
    }



    public class RegistroMaquinariaDto {
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public string? Descripcion { get; set; }
        public string? Imagen { get; set; }
        public int IdAlmacen { get; set; }
        public decimal PrecioUnitario { get; set; } = 0;
        public string? Observacion { get; set; }
        public DateTime Fecha { get; set; } = DateTime.Now;


    }


}
