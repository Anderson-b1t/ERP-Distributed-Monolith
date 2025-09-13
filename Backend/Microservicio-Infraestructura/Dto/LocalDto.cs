namespace Microservicio_Infraestructura.Dto
{
    // 📌 Para devolver información (GET)
    public class LocalDto
    {
        public int Id_Local { get; set; }
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public string? Direccion { get; set; }
        public string? Estado { get; set; }
    }

    // 📌 Para crear un local (POST)
    public class CreateLocalDto
    {
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public string? Direccion { get; set; }
    }

    // 📌 Para actualizar un local (PUT)
    public class UpdateLocalDto
    {
        public int Id_Local { get; set; }
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public string? Direccion { get; set; }
        public string? Estado { get; set; }
    }
}
