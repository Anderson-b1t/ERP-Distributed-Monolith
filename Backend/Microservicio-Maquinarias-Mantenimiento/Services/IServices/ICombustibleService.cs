using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface ICombustibleService
    {
     Task<PagRespuestaDto<ConCombustibleDto>> PagCombustibleSER(int page = 1,
       int pageSize = 10,
       string searchTerm = "");
    }
}
