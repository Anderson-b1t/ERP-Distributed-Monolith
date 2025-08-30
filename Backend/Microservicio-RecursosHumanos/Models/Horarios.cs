namespace Microservicio_RecursosHumanos.Models
{
    public class Horarios
    {
        public int IdHorario { get; set; }
        public int IdEmpleado { get; set; }
        public TimeSpan HoraEntrada { get; set; }
        public TimeSpan HoraSalida { get; set; }
    }

}
