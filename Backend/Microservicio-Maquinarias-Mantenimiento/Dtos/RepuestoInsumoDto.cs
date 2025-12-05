namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class RepuestoInsumoDto
    {
        public int IdRepuestoInsumo { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; }
        public string? Codigo { get; set; } = string.Empty;
        public string? Unidad { get; set; }
        public string? Descripcion { get; set; }
        public int? Cantidad { get; set; }
        public string? Imagen { get; set; }
        public int IdAlmacen { get; set; }
        //public string? Usuario { get; set; }
    }

    public class RegistroRepuestoDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public string? Descripcion { get; set; }
        public string? Imagen { get; set; }
        public int IdAlmacen { get; set; }
        public int Cantidad { get; set; } = 1;
        public string? Unidad { get; set; }
        public decimal PrecioUnitario { get; set; } = 0;
        public string? Observacion { get; set; }
        public DateTime Fecha { get; set; } = DateTime.Now;


    }
}
