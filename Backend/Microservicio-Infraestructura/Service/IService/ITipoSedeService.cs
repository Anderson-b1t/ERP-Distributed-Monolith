using Microservicio_Infraestructura.Dto;


namespace Microservicio_Infraestructura.IService
{
    public interface ITipoSedeService
    {
        Task<IEnumerable<TipoSedeDto>> GetAllAsync();
        Task<TipoSedeDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(TipoSedeDto dto);
        Task<bool> UpdateAsync(TipoSedeDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
