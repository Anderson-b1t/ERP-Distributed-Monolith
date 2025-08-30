using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IServices
{
    public interface IEmpleadosService
    {
        Task<IEnumerable<EmpleadosDto>> GetAllAsync();
        Task<EmpleadosDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateEmpleadoDto dto);
        Task<bool> UpdateAsync(int id, UpdateEmpleadoDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
