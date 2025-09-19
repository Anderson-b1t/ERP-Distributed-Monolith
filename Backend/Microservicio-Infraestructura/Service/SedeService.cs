using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Infraestructura.Service
{
    public class SedeService : ISedeService
    {
        private readonly ISedeRepository _repository;

        // Inyectar la interfaz, no la clase concreta
        public SedeService(ISedeRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<SedeDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<SedeDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(SedeDto dto)
        {
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(SedeDto dto)
        {
            return await _repository.UpdateAsync(dto);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }


        public async Task<IEnumerable<SedeDto>> GetByTipoSedeAsync(int idTipo)
        {
            return await _repository.GetByTipoSedeAsync(idTipo);
        }


      
       public async Task<IEnumerable<SedeDto>> GetSedesWithTipoAsync()

        {
            return await _repository.GetSedesWithTipoAsync();
        }

        
        public async Task<SedeDto?> GetByAlmacenIdAsync(int idAlmacen)

        {
            return await _repository.GetByAlmacenIdAsync(idAlmacen);
        }
    }
}
