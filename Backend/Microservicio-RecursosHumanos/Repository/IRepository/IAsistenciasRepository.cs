using Microservicio_Inventarios_Bienes.Dtos;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.IRepository
{
    public interface IAsistenciasRepository
    {
        Task<int> CreateAsync(CreateAsistenciaDto dto);

        Task<IEnumerable<AsistenciasDto>> GetAllAsync();

        Task<AsistenciasDto?> GetByIdAsync(int id);

        Task<bool> UpdateAsync(int id, UpdateAsistenciaDto dto);

        Task<bool> DeleteAsync(int id);
    }

}
