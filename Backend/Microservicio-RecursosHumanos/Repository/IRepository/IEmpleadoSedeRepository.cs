

using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository
{
    public interface IEmpleadoSedeRepository
    {
      
        Task<IEnumerable<EmpleadoSedeDto>> GetAllAsync();

   
        Task<EmpleadoSedeDto?> GetByIdAsync(int idEmpleado, int idSede);

 
        Task<int> CreateAsync(CreateEmpleadoSedeDto dto);

      
        Task<bool> UpdateAsync(int idEmpleado, int idSede, UpdateEmpleadoSedeDto dto);

        Task<bool> DeleteAsync(int idEmpleado, int idSede);
    }

}
