namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class DetalleMantenimientoDto
    {
        public int Id_detalle { get; set; }
        public int Id_mantenimiento { get; set; }
        public int Id_bien_repuesto { get; set; }
        public string NombreRepuesto { get; set; } = string.Empty;//para evitar valores nulos al ser creado si esta vacio devuelve ""
        public decimal Cantidad { get; set; }
    }

    public class MantenimientoDto
    {
        public int Id_mantenimiento { get; set; }
        public int Id_maquina { get; set; }
        public string NombreMaquina { get; set; } = string.Empty;
        public DateTime Fecha { get; set; }
        public string Tipo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public double? Costo { get; set; }
        public int Id_responsable { get; set; }
        public string NombreResponsable { get; set; } = string.Empty;

        // 👇 Aquí la lista de detalles
        public List<DetalleMantenimientoDto> Detalles { get; set; } = new();
    }

    public class RegistroDetalleMantenimientoDto
    {
        public int Id_mantenimiento { get; set; }
        public int Id_bien_repuesto { get; set; }
        public int cantidad { get; set; }
    }

    public class RegistroMantenimientoDto
    {
        public int Id_maquina{ get; set; }
        public DateTime? Fecha{ get; set; }
        public string Tipo{ get; set; } = string.Empty;
        public string? Descripcion{ get; set; }
        public double? Costo{ get; set; }
        public int Id_responsable { get; set; }
        public List<RegistroDetalleMantenimientoDto> Detalles { get; set; } = new();
    }

}
