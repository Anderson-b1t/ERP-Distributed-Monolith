namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class CombustibleDto
    {
        public int IdCombustible { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; }
        public string? Codigo { get; set; } = string.Empty;
        public string? Unidad { get; set; }
        public string? Descripcion { get; set; }
        public int? Cantidad { get; set; }
        public string? Imagen { get; set; }
        public int IdAlmacen { get; set; }
        //public string? Usuario { get; set; }


    }

    public class RegConCombustibleDto
    {

        public int id_maquina { get; set; }//id maquina
        public int id_combustible { get; set; }//id combustible
        public double cantidadAsignada { get; set; }
        public string? fecha { get; set; }
        public string? ruta { get; set; }
        public string? observaciones { get; set; }

    }

    public class ConCombustibleDto
    {

        public int idConCombustible { get; set; }
        public int id_maquina { get; set; }
        public int id_asignacion_bien { get; set; }
        public int id_combustible { get; set; }
        public double cantidadAsignada { get; set; }
        public string? fecha { get; set; }
        public string? ruta { get; set; }
        public string? observaciones { get; set; }


    }
}
