using Microservicio_Inventarios_Bienes.Models;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IMermaCampamentoRepository
    {
        Task<int> AddAsync(MermaCampamento merma);
        Task<MermaCampamento?> GetByIdAsync(int id);
        Task<IEnumerable<MermaCampamento>> GetAllAsync();
        Task<IEnumerable<MermaCampamento>> GetByAlmacenAsync(int idAlmacen);
         Task<(IEnumerable<MermaCampamento> Data, int TotalRegistros)> BuscarMermasAsync(
int? idAlmacen,
string? nombreBien,
DateTime? fechaInicio,
DateTime? fechaFin,
int page,
int pageSize);
    }
}
