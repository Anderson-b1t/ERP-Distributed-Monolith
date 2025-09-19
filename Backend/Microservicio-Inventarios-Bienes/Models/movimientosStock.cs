namespace Microservicio_Inventarios_Bienes.Models
{
    public class movimientosStock
    {

        public int IdMovimiento { get; set; }       // id_movimiento
        public int IdBienes { get; set; }           // id_bienes
        public int IdAlmacen { get; set; }          // id_almacen
        public int Cantidad { get; set; }           // cantidad
        public string? TipoMovimiento { get; set; }  // tipo_movimiento ('Ingreso' / 'Salida')
        public DateTime Fecha { get; set; }         // fecha
        public string? Observaciones { get; set; }
    }
}
