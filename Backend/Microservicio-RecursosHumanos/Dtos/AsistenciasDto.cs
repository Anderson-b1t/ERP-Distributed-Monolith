namespace Microservicio_RecursosHumanos.Dtos
{
    public class AsistenciasDto
    {
        public int Id_Asistencia { get; set; }

        public int Id_Empleado { get; set; }

        public DateTime Fecha_Hora { get; set; }
    }
    public class CreateAsistenciaDto
    {
        public int Id_Empleado { get; set; }

        public DateTime? Fecha_Hora { get; set; }  // Opcional, si se deja que SQL use GETDATE()
    }
    public class UpdateAsistenciaDto : CreateAsistenciaDto
    {

    }



}
