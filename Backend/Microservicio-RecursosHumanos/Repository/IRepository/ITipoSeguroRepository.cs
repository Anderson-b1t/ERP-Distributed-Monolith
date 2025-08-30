using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IRepository
{
    public interface ITipoSeguroRepository
    {
        Task<IEnumerable<TipoSeguroDto>> GetAllAsync();
        Task<TipoSeguroDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateTipoSeguroDto dto);
        Task<bool> UpdateAsync(int id, UpdateTipoSeguroDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
