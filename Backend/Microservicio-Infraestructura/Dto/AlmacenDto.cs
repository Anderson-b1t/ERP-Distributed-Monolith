namespace Microservicio_Infraestructura.Dto
{
    // 📌 Para listar o devolver información
    public class AlmacenDto
    {
        public int Id_Almacen { get; set; }
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public string? Ubicacion { get; set; }
        public string? Estado { get; set; }
    }

    // 📌 Para crear un nuevo almacén
    public class CreateAlmacenDto
    {
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public string? Ubicacion { get; set; }
        public string Estado { get; set; } = "Activo";
    }

    // 📌 Para actualizar un almacén
    public class UpdateAlmacenDto
    {
        public int Id_Almacen { get; set; }
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public string? Ubicacion { get; set; }
        public string? Estado { get; set; }
    }
}
