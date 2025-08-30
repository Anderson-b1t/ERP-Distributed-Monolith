namespace Microservicio_RecursosHumanos.Models
{
    public class Seguro
    {
        public int Id_Seguro { get; set; }

        public int Id_Empleado { get; set; }

        public int Id_Tipo_Seguro { get; set; }

        public int? Id_Eps { get; set; }  // nullable porque es NULL en la tabla
    }

}
