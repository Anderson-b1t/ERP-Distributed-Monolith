

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository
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
