

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository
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
