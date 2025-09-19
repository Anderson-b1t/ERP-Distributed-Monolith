using Microservicio_Inventarios_Bienes.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IBienesSedeAlmacenRepository
    {
        Task<IEnumerable<BienesSedeAlmacenDto>> GetAllAsync();
        Task<BienesSedeAlmacenDto?> GetByIdAsync(int idBsa);
        Task<int> CreateAsync(CreateBienesSedeAlmacenDto dto);
        Task<bool> UpdateAsync(UpdateBienesSedeAlmacenDto dto, string usuario);
        Task<bool> DeleteAsync(int idBsa, string usuario);
     
        Task<IEnumerable<BienesSedeAlmacenDto>> GetByAlmacenAsync(int idAlmacen);

        Task<PagedResult<BienesSedeAlmacenDto>>
    GetPagedAsync(string? searchTerm, int? idAlmacen, DateTime? fechaInicio, DateTime? fechaFin, int page, int pageSize);


        Task<PagedResult<BienesSedeAlmacenDto>> GetPagedConfirmadosAsync(
     string? searchTerm, int? idAlmacen, DateTime? fechaInicio, DateTime? fechaFin, int page, int pageSize);

        }
}
