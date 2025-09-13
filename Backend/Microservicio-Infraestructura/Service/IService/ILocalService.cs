using Microservicio_Infraestructura.Dto;

namespace Microservicio_Infraestructura.IService
{
    public interface ILocalService
    {
        Task<IEnumerable<LocalDto>> GetAllAsync();
        Task<LocalDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(LocalDto dto);
        Task<bool> UpdateAsync(LocalDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
