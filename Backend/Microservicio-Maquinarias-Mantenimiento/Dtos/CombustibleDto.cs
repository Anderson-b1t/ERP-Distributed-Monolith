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
        public DateTime? fecha { get; set; }
        public string? ruta { get; set; }
        public string? observaciones { get; set; }

    }

    public class ConCombustible2Dto
    {

        public int idConCombustible { get; set; }
        public int id_maquina { get; set; }
        public int id_asignacion_bien { get; set; }
        public int id_combustible { get; set; }
        public double cantidadAsignada { get; set; }
        public DateTime? fecha { get; set; }
        public string? ruta { get; set; }
        public string? observaciones { get; set; }


    }
    public class ConCombustibleDto
    {
        public int IdConCombustible { get; set; }
        public int Id_Maquina { get; set; }
        public string? NombreMaquina { get; set; }
        public int Id_Asignacion_Bien { get; set; }
        public int Id_Combustible { get; set; }
        public string? NombreCombustible { get; set; }
        public string? Unidad { get; set; }  // 👈 NUEVO CAMPO
        public decimal CantidadAsignada { get; set; }
        public DateTime Fecha { get; set; }
        public string? Ruta { get; set; }
        public string? Observaciones { get; set; }
        public string? NombreEmpleadoActual { get; set; }
    }
    public class RegistroCombustibleDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public string? Descripcion { get; set; }
        public string? Imagen { get; set; }
        public int IdAlmacen { get; set; }
        public int Cantidad { get; set; } = 1;
        public string? Unidad{ get; set; }
        public decimal PrecioUnitario { get; set; } = 0;
        public string? Observacion { get; set; }
        public DateTime Fecha { get; set; } = DateTime.Now;


    }


}
