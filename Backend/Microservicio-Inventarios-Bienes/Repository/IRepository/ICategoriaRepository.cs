using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface ICategoriaRepository
    {
        Task<IEnumerable<CategoriaDto>> GetAllAsync();
        Task<CategoriaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateCategoriaDto dto);
        Task<bool> UpdateAsync(int id, UpdateCategoriaDto dto);
        Task<bool> DeleteAsync(int id);
        Task<bool> TieneBienesAsociadosAsync(int idCategoria);
    }
}
