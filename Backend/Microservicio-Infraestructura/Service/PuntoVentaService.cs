using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.IService;

namespace Microservicio_Infraestructura.Service
{
    public class PuntoVentaService : IPuntoVentaService
    {
        private readonly IPuntoVentaRepository _repository;

        public PuntoVentaService(IPuntoVentaRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<PuntoVentaDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<PuntoVentaDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(PuntoVentaDto dto)
        {
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(PuntoVentaDto dto)
        {
            return await _repository.UpdateAsync(dto);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }
}
