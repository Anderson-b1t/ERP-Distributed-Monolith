

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository
{
    public interface IEmpleadoSedeRepository
    {
        Task<IEnumerable<EmpleadoSedeDto>> GetAllAsync();
        Task<EmpleadoSedeDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateEmpleadoSedeDto dto);
        Task<bool> UpdateAsync(int id, UpdateEmpleadoSedeDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
