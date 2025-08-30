namespace Microservicio_RecursosHumanos.Dtos
{
    public class HorarioDto
    {
        public int IdHorario { get; set; }
        public int IdEmpleado { get; set; }
        public TimeSpan HoraEntrada { get; set; }
        public TimeSpan HoraSalida { get; set; }
    }

    public class CreateHorarioDto
    {
        public int IdEmpleado { get; set; }
        public TimeSpan HoraEntrada { get; set; }
        public TimeSpan HoraSalida { get; set; }
    }
    public class UpdateHorarioDto : CreateHorarioDto
    {
        public int IdHorario { get; set; }
    }   
}
