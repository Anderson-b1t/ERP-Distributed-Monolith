namespace Microservicio_Infraestructura.Dto
{
    // 📌 Para devolver información (GET)
    public class AreaDto
    {
        public int Id_Area { get; set; }
        public string? Nombre { get; set; }
        public string? Descripcion { get; set; }
    }

    // 📌 Para crear un área (POST)
    public class CreateAreaDto
    {
        public string? Nombre { get; set; }
        public string? Descripcion { get; set; }
    }

    // 📌 Para actualizar un área (PUT)
    public class UpdateAreaDto
    {
        public int Id_Area { get; set; }
        public string? Nombre { get; set; }
        public string? Descripcion { get; set; }
    }
}
