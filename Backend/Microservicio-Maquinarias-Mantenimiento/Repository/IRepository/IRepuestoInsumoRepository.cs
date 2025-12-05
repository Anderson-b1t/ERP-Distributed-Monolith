using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IRepuestoInsumoRepository
    {
        Task<PagRespuestaDto<RepuestoInsumoDto>> ListFiltroPaginacionREPO(
        int page, int pageSize, string searchTerm);
        Task<IEnumerable<RepuestoInsumoDto>> SoloListadoRepuestosInsumos();
        Task<int> CreateNuevoRepuesto(RegistroRepuestoDto dto, string user);
        Task<RegistroRepuestoDto?> GetRepuestoByIdREPO(int id);
        Task<bool> UpdateRepuestoREPO(int id, RegistroRepuestoDto dto, string user);
        Task<bool> DeleteRepuestoREPO(int id, string usuario);
    }
}
