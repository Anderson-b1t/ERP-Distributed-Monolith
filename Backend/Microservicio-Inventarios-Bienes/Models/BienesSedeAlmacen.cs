namespace Microservicio_Inventarios_Bienes.Models
{
    public class BienesSedeAlmacen
    {
        
            public int IdBsa { get; set; } // id_bsa
            public int IdBienes { get; set; } // id_bienes
            public int IdAlmacen { get; set; } // id_almacen
            public int Cantidad { get; set; } // cantidad
            public DateTime FechaAsignacion { get; set; } = DateTime.Now; // fecha_asignacion
            public string Estado { get; set; } = "Activo"; // estado
            public string? Observacion { get; set; } // observacion
            public string? ObservacionRecepcion { get; set; } // observacion_recepcion

    }
}
