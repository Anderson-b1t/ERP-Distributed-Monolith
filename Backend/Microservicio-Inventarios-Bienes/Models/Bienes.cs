namespace Microservicio_Inventarios_Bienes.Models
{
    public class Bienes
    {
        public int IdBienes { get; set; }
        public string Nombre { get; set; } = null!;
        public string? Marca { get; set; }
        public string? Codigo { get; set; }
        public string? Unidad { get; set; }
        public int? IdCategoria { get; set; }
        public string? Descripcion { get; set; }
        public byte[]? Imagen { get; set; }

        // Nueva relación con TipoBien
        public int? IdTipoBien { get; set; }
        public TipoBien? TipoBien { get; set; }
        public Categoria? Categoria { get; set; }

        public List<AsignarBien>? AsignarBiens { get; set; } = new();
        public List<HistorialBiene>? HistorialBienes { get; set; } = new();
        public List<Stock>? Stocks { get; set; } = new();   
    }
}
