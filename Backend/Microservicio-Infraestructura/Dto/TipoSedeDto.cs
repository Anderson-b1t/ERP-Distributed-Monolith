namespace Microservicio_Infraestructura.Dto
{
    // 📌 Para devolver información (GET)
    public class TipoSedeDto
    {
        public int Id_Tipo_Sede { get; set; }
        public string? Nombre { get; set; }
    }

    // 📌 Para crear un tipo de sede (POST)
    public class CreateTipoSedeDto
    {
        public string? Nombre { get; set; }
    }

    // 📌 Para actualizar un tipo de sede (PUT)
    public class UpdateTipoSedeDto
    {
        public int Id_Tipo_Sede { get; set; }
        public string? Nombre { get; set; }
    }
}
