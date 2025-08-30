

using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using Microservicio_Inventarios_Bienes.IServices;

namespace Microservicio_Inventarios_Bienes.Services
{
    public class EmpleadoAreaService : IEmpleadoAreaService
    {
        private readonly IEmpleadoAreaRepository _repository;

        public EmpleadoAreaService(IEmpleadoAreaRepository repository)
        {
            _repository = repository;
        }

        public Task<IEnumerable<EmpleadoAreaDto>> GetAllAsync()
        {
            return _repository.GetAllAsync();
        }

        public Task<EmpleadoAreaDto?> GetByIdAsync(int id)
        {
            return _repository.GetByIdAsync(id);
        }

        public Task<int> CreateAsync(CreateEmpleadoAreaDto dto)
        {
            return _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateEmpleadoAreaDto dto)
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
