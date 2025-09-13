namespace Microservicio_Infraestructura.Dto
{
    // 📌 Para devolver información (GET)
    public class PuntoVentaDto
    {
        public int Id_Pv { get; set; }
        public int Id_Local { get; set; }
        public string? Nombre { get; set; }
        public string? Estado { get; set; }
    }

    // 📌 Para crear un punto de venta (POST)
    public class CreatePuntoVentaDto
    {
        public int Id_Local { get; set; }
        public string? Nombre { get; set; }
    }

    // 📌 Para actualizar un punto de venta (PUT)
    public class UpdatePuntoVentaDto
    {
        public int Id_Pv { get; set; }
        public int Id_Local { get; set; }
        public string? Nombre { get; set; }
        public string? Estado { get; set; }
    }
}
