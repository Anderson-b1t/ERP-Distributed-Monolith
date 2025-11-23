using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IConsumoCombustibleRepository
    {
        Task<int> CreateNewRegConCombustible(RegConCombustibleDto dto, string user);
        Task<PagRespuestaDto<ConCombustibleDto>> ListPagConCombustible(
            int page, int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);
        Task<IEnumerable<ConCombustibleDto>> GetConCombustibleFiltradosParaExportarREPO(
        string searchTerm,
        DateTime? fechaInicio,
        DateTime? fechaFin);
    }
}
