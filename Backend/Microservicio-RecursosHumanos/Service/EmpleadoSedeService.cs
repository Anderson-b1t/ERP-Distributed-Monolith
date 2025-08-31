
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

        public Task<IEnumerable<EmpleadoSedeDto>> GetAllAsync()
        {
            return _repository.GetAllAsync();
        }

        public Task<EmpleadoSedeDto?> GetByIdAsync(int id)
        {
            return _repository.GetByIdAsync(id);
        }

        public Task<int> CreateAsync(CreateEmpleadoSedeDto dto)
        {
            return _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateEmpleadoSedeDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("El registro que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El registro que intentas eliminar no existe ❌");

            return true;
        }
    }
}
