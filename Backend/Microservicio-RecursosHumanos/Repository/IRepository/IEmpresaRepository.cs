

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository  
{
   public interface IEmpresaRepository
    {
        Task<IEnumerable<EmpresaDto>> GetAllAsync();
        Task<EmpresaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateEmpresaDto dto);
        Task<bool> UpdateAsync(int id, UpdateEmpresaDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
