using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IRepository
{
   public interface ISeguroRepository
    {
        Task<IEnumerable<SeguroDto>> GetAllAsync();
        Task<SeguroDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateSeguroDto dto);
        Task<bool> UpdateAsync(int id, UpdateSeguroDto dto);
        Task<bool> DeleteAsync(int id);
       
    }

}
