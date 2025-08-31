
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Service.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_RecursosHumanos.Service
{
    public class TipoSeguroService : ITipoSeguroService
    {
        private readonly ITipoSeguroRepository _repository;

        public TipoSeguroService(ITipoSeguroRepository repository)
        {
            _repository = repository;
        }

        public Task<IEnumerable<TipoSeguroDto>> GetAllAsync()
        {
            return _repository.GetAllAsync();
        }

        public Task<TipoSeguroDto?> GetByIdAsync(int id)
        {
            return _repository.GetByIdAsync(id);
        }

        public Task<int> CreateAsync(CreateTipoSeguroDto dto)
        {
            return _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateTipoSeguroDto dto)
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
