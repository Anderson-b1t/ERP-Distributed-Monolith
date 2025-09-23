using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IControlStockCategoriaRepository
    {
        Task<IEnumerable<ControlStockCategoriaDto>> GetAllAsync();
        Task<ControlStockCategoriaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateControlStockCategoriaDto dto);
        Task<int> UpdateAsync(UpdateControlStockCategoriaDto dto);
        Task<int> DeleteAsync(int id);
    }
}
