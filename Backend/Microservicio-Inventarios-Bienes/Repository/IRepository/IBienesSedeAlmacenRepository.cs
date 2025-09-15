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
        Task<bool> UpdateAsync(UpdateBienesSedeAlmacenDto dto);
        Task<bool> DeleteAsync(int idBsa);
        Task<IEnumerable<BienesSedeAlmacenDto>> GetByAlmacenAsync(int idAlmacen);
    }
}
