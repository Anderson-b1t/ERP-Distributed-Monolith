using Microservicio_Infraestructura.Dto;

namespace Microservicio_Infraestructura.IService
{
    public interface IAreaService
    {
        Task<IEnumerable<AreaDto>> GetAllAsync();
        Task<AreaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(AreaDto area);
        Task<bool> UpdateAsync(AreaDto area);
        Task<bool> DeleteAsync(int id);
    }
}
