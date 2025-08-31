
using Microservicio_RecursosHumanos.Dtos;


namespace Microservicio_RecursosHumanos.Repository.IRepository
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
