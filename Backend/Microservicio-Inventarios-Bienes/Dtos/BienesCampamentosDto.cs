namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class BienesCampamentosDto
    {
        public int Id_Bienes { get; set; }
        public string? Nombre { get; set; }
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public int? CantidadTotal { get; set; }
        public string? Unidad { get; set; }
        public DateTime? Fecha { get; set; }   
        public string? CategoriaNombre { get; set; } 
        public string? Descripcion { get; set; }
        public string? Imagen { get; set; }

        public string? EstadoPedido { get; set; }


    }


}
