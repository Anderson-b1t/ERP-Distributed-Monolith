using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IRepuestoInsumoRepository
    {
        Task<PagRespuestaDto<RepuestoInsumoDto>> ListFiltroPaginacionREPO(
        int page, int pageSize, string searchTerm);
        Task<IEnumerable<RepuestoInsumoDto>> SoloListadoRepuestosInsumos();
    }
}
