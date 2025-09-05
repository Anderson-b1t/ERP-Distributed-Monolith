namespace Microservicio_Maquinarias_Mantenimiento.Models;
public class Bienes
{

    public int id_bienes { get; set; }
    public string nombre { get; set; } = null!;
    public string? marca { get; set; }
    public string? codigo { get; set; }
    public string? unidad { get; set; }
    public int? id_categoria { get; set; }
    public string? descripcion { get; set; }
    public byte[]? imagen { get; set; }

     
}

