namespace Microservicio_Infraestructura.Dto
{
    // 📌 Para devolver información (GET)
    public class SedeDto
    {
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public int Id_Tipo_Sede { get; set; }

        public string? Direccion { get; set; }
        public DateTime? Fecha_Apertura { get; set; }
        public DateTime? Fecha_Inicio { get; set; }
        public DateTime? Fecha_Fin { get; set; }
    }

    // 📌 Para crear una sede (POST)
    public class CreateSedeDto
    {
        public string? Nombre { get; set; }
        public int Id_Tipo_Sede { get; set; }

        public string? Direccion { get; set; }
        public DateTime? Fecha_Apertura { get; set; }
        public DateTime? Fecha_Inicio { get; set; }
        public DateTime? Fecha_Fin { get; set; }
    }

    // 📌 Para actualizar una sede (PUT)
    public class UpdateSedeDto
    {
        public int Id_Sede { get; set; }
        public string? Nombre { get; set; }
        public int Id_Tipo_Sede { get; set; }
      
        public string? Direccion { get; set; }
    }
}