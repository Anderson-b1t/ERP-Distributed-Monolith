using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IRepository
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
