using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface ICombustibleService
    {
         Task<PagRespuestaDto<CombustibleDto>> PagCombustibleSER(int page = 1,
           int pageSize = 10,
           string searchTerm = "");
        Task<IEnumerable<CombustibleDto>> SoloListadoCombustibleSER();
        Task<int> CreateCombustibleSER(RegistroCombustibleDto dto, string user);
        Task<RegistroCombustibleDto?> GetCombustibleByIdSER(int id);
        Task<bool> UpdateCombustibleSER(int id, RegistroCombustibleDto dto, string user);
        Task<bool> DeleteCombustibleSER(int id, string usuario);
    }

}
