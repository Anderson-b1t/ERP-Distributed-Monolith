namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class MaquinariaDto
    {
        //cuando haces un get no se requiere el id de la categoria
        public int id_bienes { get; set; }
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; } = string.Empty;
        public string? Codigo { get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string? Imagen { get; set; }
 


    }

    public class PaginacionRespuesta<T>
    {
        public List<T> Registros { get; set; } = new();
        public int Total { get; set; }
    }

    public class CreateBienesDto
    {
        public string Nombre { get; set; } = string.Empty;
        public string? Marca { get; set; } = string.Empty;
        public string? Codigo { get; set; } = string.Empty;
        public string? Unidad { get; set; } = string.Empty;
        //string.Empty hace que éste vacio y no nulo que son dos valores diferentes
        public string? Fecha {  get; set; } = string.Empty;
        public string? Descripcion { get; set; }
        public string? Imagen { get; set; }

        // 👉 Relación con otras tablas
        public int IdAlmacen { get; set; }
        public string? Usuario { get; set; }

    }


}
