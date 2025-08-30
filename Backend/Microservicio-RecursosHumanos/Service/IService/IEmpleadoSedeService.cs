using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.IServices
{
    public interface IEmpleadoSedeService
    {
        Task<IEnumerable<EmpleadoSedeDto>> GetAllAsync();
        Task<EmpleadoSedeDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateEmpleadoSedeDto dto);
        Task<bool> UpdateAsync(int id, UpdateEmpleadoSedeDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
