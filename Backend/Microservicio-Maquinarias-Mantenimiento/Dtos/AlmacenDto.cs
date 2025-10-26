namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class AlmacenDto
    {
        public int IdAlmacen { get; set; }
        public int IdSede { get; set; }//mediante id_sede buscar en la tabla sede el id_tipo_sede
        public string Nombre { get; set; } = string.Empty;
        public string? Ubicacion { get; set; }
        public string? Estado { get; set; } = "Activo";
        //datos de sede
        public string NombreSede { get; set; } = string.Empty;
        public int IdTipoSede { get; set; }//id tipo sede sirve para identificar el tipo 
        public string DireccionSede { get; set; } = string.Empty;
        public DateTime FechaApertura { get; set; }
        //datos de tiposede
        public string NombreTipoSede { get; set; } = string.Empty;

    }
}
