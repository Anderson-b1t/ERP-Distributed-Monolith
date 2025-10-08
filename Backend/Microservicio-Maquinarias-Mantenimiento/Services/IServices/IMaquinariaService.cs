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

    }
    
}
