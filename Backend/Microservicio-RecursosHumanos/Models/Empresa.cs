namespace Microservicio_RecursosHumanos.Models
{
    public class Empresa
    {
        public int Id_Empresa { get; set; }

        public string Ruc { get; set; } = string.Empty;

        public string Nombre { get; set; } = string.Empty;

        public string? Direccion { get; set; }
    }

}
