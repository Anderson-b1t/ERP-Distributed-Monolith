

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Service.IService
{
    public interface IAsistenciasService
    {
        Task<IEnumerable<AsistenciasDto>> GetAllAsync();
        Task<AsistenciasDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateAsistenciaDto dto);
        Task<bool> UpdateAsync(int id, UpdateAsistenciaDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
