using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IServices
{
    public interface ISeguroService
    {
        Task<IEnumerable<SeguroDto>> GetAllAsync();
        Task<SeguroDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateSeguroDto dto);
        Task<bool> UpdateAsync(int id, UpdateSeguroDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
