

using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Services
{
    public interface IBienesService
    {
        Task<IEnumerable<BienesDto>> GetAllAsync();
        Task<BienesDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateBienesDto dto);
        Task<bool> UpdateAsync(int id, UpdateBienesDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
