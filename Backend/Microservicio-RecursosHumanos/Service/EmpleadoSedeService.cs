using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Service.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_RecursosHumanos.Service
{
    public class EmpleadoSedeService : IEmpleadoSedeService
    {
        private readonly IEmpleadoSedeRepository _repository;

        public EmpleadoSedeService(IEmpleadoSedeRepository repository)
        {
            _repository = repository;
        }

        // Obtener todos los registros
        public async Task<IEnumerable<EmpleadoSedeDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        // Obtener un registro por idEmpleado + idSede
        public async Task<EmpleadoSedeDto?> GetByIdAsync(int idEmpleado, int idSede)
        {
            return await _repository.GetByIdAsync(idEmpleado, idSede);
        }

        // Crear un nuevo registro
        public async Task<int> CreateAsync(CreateEmpleadoSedeDto dto)
        {
            return await _repository.CreateAsync(dto);
        }

        // Actualizar un registro existente
        public async Task<bool> UpdateAsync(int idEmpleado, int idSede, UpdateEmpleadoSedeDto dto)
        {
            return await _repository.UpdateAsync(idEmpleado, idSede, dto);
        }

        // Eliminar un registro
        public async Task<bool> DeleteAsync(int idEmpleado, int idSede)
        {
            return await _repository.DeleteAsync(idEmpleado, idSede);
        }
    }
}
