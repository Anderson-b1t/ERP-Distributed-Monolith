namespace Microservicio_Inventarios_Bienes.Service.IService
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;

    public interface ICategoriaService
    {
        Task<IEnumerable<CategoriaDto>> GetAllAsync();
        Task<CategoriaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateCategoriaDto dto);
        Task<bool> UpdateAsync(int id, UpdateCategoriaDto dto);
        Task<bool> DeleteAsync(int id);
        Task<bool> TieneBienesAsociadosAsync(int idCategoria);
    }

}
