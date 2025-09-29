using Microservicio_Inventarios_Bienes.Models;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface IMermaCampamentoService
    {
        Task<int> AddAsync(MermaCampamento merma);
        Task<MermaCampamento?> GetByIdAsync(int id);
        Task<IEnumerable<MermaCampamento>> GetAllAsync();
        Task<IEnumerable<MermaCampamento>> GetByAlmacenAsync(int idAlmacen);
    }
}
