using Microservicio_Infraestructura.Dto;

namespace Microservicio_Infraestructura.IService
{
    public interface IAlmacenService
    {
        Task<IEnumerable<AlmacenDto>> GetAllAsync();
        Task<AlmacenDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(AlmacenDto almacen);
        Task<bool> UpdateAsync(AlmacenDto almacen);
        Task<bool> DeleteAsync(int id);
        Task<IEnumerable<AlmacenDto>> GetAlmacenesCampamentosAsync();
        
    }
}
