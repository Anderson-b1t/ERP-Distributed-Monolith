using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IRepuestoInsumoService
    {
        Task<PagRespuestaDto<RepuestoInsumoDto>> PagRepuestoInsumoSER(
                    int page, int pageSize, string searchTerm);
        Task<IEnumerable<RepuestoInsumoDto>> SoloListadoRepuestosSER();
        Task<int> CreateRepuestoSER(RegistroRepuestoDto dto, string user);
        Task<RegistroRepuestoDto?> GetRepuestoByIdSER(int id);
        Task<bool> UpdateRepuestoSER(int id, RegistroRepuestoDto dto, string user);
        Task<bool> DeleteRepuestoSER(int id, string usuario);
    }
}
