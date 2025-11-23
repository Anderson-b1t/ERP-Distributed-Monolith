using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IConsumoCombustibleService
    {
        Task<int> CreateRegConCombustibleSER(RegConCombustibleDto dto, string user);
        Task<PagRespuestaDto<ConCombustibleDto>> PagConCombustibleSER(int page,
              int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFi);

        Task<IEnumerable<ConCombustibleDto>> GetConCombustibleFiltradosParaExportarSER(
                string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);
    }
}
