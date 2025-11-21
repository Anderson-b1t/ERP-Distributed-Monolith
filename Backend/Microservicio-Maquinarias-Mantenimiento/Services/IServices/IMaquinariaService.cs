using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IMaquinariaService
    {

        Task<IEnumerable<MaquinariaDto>> GetOnlylistMaquinarias();
        Task<PaginacionRespuesta<MaquinariaDto>> PaginadoMaquinariasAsync(
            int page = 1,
            int pageSize = 5,
            string searchTerm = "");
        Task<int> CreateMaquinariaSER(RegistroMaquinariaDto dto, string user);
        Task<RegistroMaquinariaDto?> GetMaquinariaByIdSER(int id);
        Task<bool> UpdateMaquinariaSER(int id, RegistroMaquinariaDto dto, string user);
        Task<bool> DeleteMaquinariaSER(int id, string usuario);
    }
    
}
