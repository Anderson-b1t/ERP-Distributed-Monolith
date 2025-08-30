using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.DTOs;

namespace Microservicio_Inventarios_Bienes.Repositories
{
    public interface IBienesRepository
    {
        Task<IEnumerable<BienesDto>> GetAllAsync();
        Task<BienesDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateBienesDto dto, int idAlmacen);
        Task<bool> UpdateAsync(int id, UpdateBienesDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
