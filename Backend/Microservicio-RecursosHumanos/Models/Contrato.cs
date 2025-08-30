namespace Microservicio_RecursosHumanos.Models
{
    public class Contrato
    {
        public int IdContrato { get; set; }
        public int IdEmpleado { get; set; }
        public string Tipo { get; set; } = null!;
        public DateTime FechaInicio { get; set; }
        public DateTime? FechaFin { get; set; }
        public decimal Sueldo { get; set; }
    }
}
