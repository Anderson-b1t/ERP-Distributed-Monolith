using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Models;


namespace Microservicio_Inventarios_Bienes.Repositories
{
    public interface IBienesRepository
    {
        Task<IEnumerable<BienesDto>> GetAllAsync();
        Task<BienesDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateBienesDto dto );
        Task<bool> UpdateAsync(int id, UpdateBienesDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
