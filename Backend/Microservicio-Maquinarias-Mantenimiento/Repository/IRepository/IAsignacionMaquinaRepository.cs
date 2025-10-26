using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IAsignacionMaquinaRepository
    {
        Task<PagRespuestaDto<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosPaginadosREPO(
    int page, int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);
        Task<IEnumerable<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosParaExportarREPO(
            string searchTerm,
            DateTime? fechaInicio,
            DateTime? fechaFin);
        Task<IEnumerable<AlmacenDto>> GetListAlmacenREPO();
        Task<int> CreateAsignacionMaquinaREPO(CrearAsignarMaquinaDto dto, string user);
    }
}
