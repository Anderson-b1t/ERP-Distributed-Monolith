using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IListadoMaquinariaService
    {

        Task<IEnumerable<MaquinariaDto>> GetOnlylistMaquinarias();
        Task<PaginacionRespuesta<MaquinariaDto>> PaginadoMaquinariasAsync(
            int page = 1,
            int pageSize = 10,
            string searchTerm = "");
        Task<int> CreateMaquinariaSER(CreateBienesDto dto, string user);

    }
    
}
