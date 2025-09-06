namespace Microservicio_Maquinarias_Mantenimiento.Dtos
{
    public class PagRespuestaDto<T>
    {

        public List<T> Registros { get; set; } = new();
        public int Total { get; set; }
        
    }
}
