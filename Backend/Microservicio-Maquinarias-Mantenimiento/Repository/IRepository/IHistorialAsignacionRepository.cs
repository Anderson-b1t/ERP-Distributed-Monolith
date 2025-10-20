using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IHistorialAsignacionRepository
    {
        Task<PagRespuestaDto<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosPaginadosREPO(
    int page, int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);
        Task<IEnumerable<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosParaExportarREPO(
            string searchTerm,
            DateTime? fechaInicio,
            DateTime? fechaFin);
    }
}
