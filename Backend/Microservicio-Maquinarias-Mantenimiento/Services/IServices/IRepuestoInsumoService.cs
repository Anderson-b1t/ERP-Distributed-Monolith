using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IRepuestoInsumoService
    {
        Task<PagRespuestaDto<RepuestoInsumoDto>> PagRepuestoInsumoSER(
                    int page, int pageSize, string searchTerm);
        Task<IEnumerable<RepuestoInsumoDto>> SoloListadoRepuestosSER();
    }
}
