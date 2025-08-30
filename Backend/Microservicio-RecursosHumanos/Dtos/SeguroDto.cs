namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class SeguroDto
    {
        public int Id_Seguro { get; set; }

        public int Id_Empleado { get; set; }

        public int Id_Tipo_Seguro { get; set; }

        public int? Id_Eps { get; set; }  // Nullable ya que puede ser NULL en la BD
    }

    public class CreateSeguroDto
    {
        public int Id_Empleado { get; set; }

        public int Id_Tipo_Seguro { get; set; }

        public int? Id_Eps { get; set; }
    }
    public class UpdateSeguroDto : CreateSeguroDto
    {
        public int Id_Seguro { get; set; }
    }

}
