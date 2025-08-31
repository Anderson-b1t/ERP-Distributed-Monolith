

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Service.IService
{
    public interface IEmpleadoAreaService
    {
        Task<IEnumerable<EmpleadoAreaDto>> GetAllAsync();
        Task<EmpleadoAreaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateEmpleadoAreaDto dto);
        Task<bool> UpdateAsync(int id, UpdateEmpleadoAreaDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
