using Microservicio_Inventarios_Bienes.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface IBienesSedeAlmacenService
    {
        Task<IEnumerable<BienesSedeAlmacenDto>> GetAllAsync();
        Task<BienesSedeAlmacenDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateBienesSedeAlmacenDto dto);
        Task<bool> UpdateAsync(UpdateBienesSedeAlmacenDto dto);
        Task<bool> DeleteAsync(int id);
        Task<IEnumerable<BienesSedeAlmacenDto>> GetByAlmacenAsync(int idAlmacen); // Para listar bienes de un almacén
    }
}
