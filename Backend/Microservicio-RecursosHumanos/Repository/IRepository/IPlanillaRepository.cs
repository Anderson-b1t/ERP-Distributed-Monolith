

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository
{
 public interface IPlanillaRepository
    {
        Task<IEnumerable<PlanillaDto>> GetAllAsync();
        Task<PlanillaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreatePlanillaDto dto);
        Task<bool> UpdateAsync(int id, UpdatePlanillaDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
