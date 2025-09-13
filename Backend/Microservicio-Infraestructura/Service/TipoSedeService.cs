using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.IService;
using Microservicio_Infraestructura.Repository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Infraestructura.Service
{
    public class TipoSedeService : ITipoSedeService
    {
        private readonly ITipoSedeRepository _repository;

        public TipoSedeService(ITipoSedeRepository repository)
        {
            _repository = repository;
        }

        // Obtener todos los tipos de sede
        public async Task<IEnumerable<TipoSedeDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        // Obtener tipo de sede por ID
        public async Task<TipoSedeDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        // Crear nuevo tipo de sede
        public async Task<int> CreateAsync(TipoSedeDto dto)
        {
            return await _repository.CreateAsync(dto);
        }

        // Actualizar tipo de sede existente
        public async Task<bool> UpdateAsync(TipoSedeDto dto)
        {
            return await _repository.UpdateAsync(dto);
        }

        // Eliminar tipo de sede
        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }
}
