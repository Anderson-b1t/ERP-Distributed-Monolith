using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IServices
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
