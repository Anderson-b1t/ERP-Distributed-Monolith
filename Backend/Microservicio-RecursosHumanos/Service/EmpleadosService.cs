
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Service.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_RecursosHumanos.Service
{
    public class EmpleadosService : IEmpleadosService
    {
        private readonly IEmpleadosRepository  _repository;

        public EmpleadosService(IEmpleadosRepository repository)
        {
            _repository = repository;
        }

        public Task<IEnumerable<EmpleadosDto>> GetAllAsync()
        {
            return _repository.GetAllAsync();
        }

        public Task<EmpleadosDto?> GetByIdAsync(int id)
        {
            return _repository.GetByIdAsync(id);
        }

        public Task<int> CreateAsync(CreateEmpleadoDto dto)
        {
            return _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateEmpleadoDto dto)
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


        public async Task UpdateFotoAsync(int idEmpleado, string fotoUrl)
        {
            var empleado = await _repository.GetByIdAsync(idEmpleado);
            if (empleado != null)
            {
                empleado.FotoUrl = fotoUrl;
                await _repository.UpdateAsync(idEmpleado, new UpdateEmpleadoDto
                {
                    // Rellenar los campos necesarios
                    FotoUrl = fotoUrl
                });
            }
        }
    }
}
