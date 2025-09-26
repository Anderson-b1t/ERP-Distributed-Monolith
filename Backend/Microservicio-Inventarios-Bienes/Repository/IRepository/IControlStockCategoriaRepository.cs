using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IControlStockCategoriaRepository
    {
        Task<IEnumerable<ControlStockCategoriaDto>> GetAllAsync();
        Task<ControlStockCategoriaDto?> GetByIdAsync(int id); // <- aquí permites null
        Task<int> CreateAsync(CreateControlStockCategoriaDto dto);
        Task<bool> UpdateAsync(int id, UpdateControlStockCategoriaDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
