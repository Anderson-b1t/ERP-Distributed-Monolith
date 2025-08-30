using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IServices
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
