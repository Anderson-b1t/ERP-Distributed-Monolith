using Microservicio_Infraestructura.Dto;

namespace Microservicio_Infraestructura.IRepository
{
    public interface ITipoSedeRepository
    {
        Task<IEnumerable<TipoSedeDto>> GetAllAsync();
        Task<TipoSedeDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(TipoSedeDto dto);
        Task<bool> UpdateAsync(TipoSedeDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
