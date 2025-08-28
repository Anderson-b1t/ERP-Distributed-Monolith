using Microservicio_Inventarios_Bienes.Models;

public class TipoBien
{
    public int IdTipoBien { get; set; }              // id_tipo_bien
    public string Nombre { get; set; } = null!;      // nombre del tipo de bien
    public string? Descripcion { get; set; }        // descripción opcional

    // Relación con bienes (un tipo puede tener muchos bienes)
    public List<Bienes>? Bienes { get; set; } = new();
}
