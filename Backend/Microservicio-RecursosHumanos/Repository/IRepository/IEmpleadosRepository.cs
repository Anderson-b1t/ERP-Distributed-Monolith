

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository          
{
   public interface IEmpleadosRepository
    {
        Task<IEnumerable<EmpleadosDto>> GetAllAsync();
        Task<EmpleadosDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateEmpleadoDto dto);
        Task<bool> UpdateAsync(int id, UpdateEmpleadoDto dto);
        Task<bool> DeleteAsync(int id);
        Task<bool> UpdateFotoAsync(int id, string fotoUrl);



    }

}
