using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IServices
{
    public interface IPlanillaService
    {
        Task<IEnumerable<PlanillaDto>> GetAllAsync();
        Task<PlanillaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreatePlanillaDto dto);
        Task<bool> UpdateAsync(int id, UpdatePlanillaDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
