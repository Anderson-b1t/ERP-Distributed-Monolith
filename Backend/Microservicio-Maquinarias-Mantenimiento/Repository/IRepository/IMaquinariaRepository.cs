using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IMaquinariaRepository
    {
        Task<int> CreateNuevaMaquinaria(RegistroMaquinariaDto dto, string user);
        Task<IEnumerable<MaquinariaDto>> ListadoMaquinaria();
        Task<PaginacionRespuesta<MaquinariaDto>> ListadoMaquinariaAsync(int page, int pageSize, string searchTerm);
        Task<RegistroMaquinariaDto?> GetMaquinariaByIdREPO(int id);
        Task<bool> UpdateMaquinariaREPO(int id, RegistroMaquinariaDto dto, string user);
        Task<bool> DeleteMaquinariaREPO(int id, string usuario);

    }
}
