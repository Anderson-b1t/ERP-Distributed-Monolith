using Microservicio_Inventarios_Bienes.Models;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IMermaCampamentoRepository
    {
        Task<int> AddAsync(MermaCampamento merma);
        Task<MermaCampamento?> GetByIdAsync(int id);
        Task<IEnumerable<MermaCampamento>> GetAllAsync();
        Task<IEnumerable<MermaCampamento>> GetByAlmacenAsync(int idAlmacen);
    }
}
