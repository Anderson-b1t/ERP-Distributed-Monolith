using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IHistorialAsignacionService
    {
        Task<PagRespuestaDto<HistorialAsignacionDto>> GetPagHistorialAsignacionSER(int page,
           int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);
        Task<IEnumerable<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosParaExportarSER(
     string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);
    }
}
