namespace Microservicio_RecursosHumanos.Dtos
{
    public class ContratoDto
    {
        public int IdContrato { get; set; }
        public int IdEmpleado { get; set; }
        public string Tipo { get; set; } = null!;
        public DateTime FechaInicio { get; set; }
        public DateTime? FechaFin { get; set; }
        public decimal Sueldo { get; set; }
    }

    public class CreateContratoDto
    {
        public int IdEmpleado { get; set; }
        public string Tipo { get; set; } = null!;
        public DateTime FechaInicio { get; set; }
        public DateTime? FechaFin { get; set; }
        public decimal Sueldo { get; set; }
    }
    public class UpdateContratoDto : CreateContratoDto
    {
        public int IdContrato { get; set; }
    }
}
