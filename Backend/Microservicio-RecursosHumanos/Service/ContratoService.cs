using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Service.IService;


namespace Microservicio_RecursosHumanos.Services
{
    public class ContratoService : IContratoService
    {
        private readonly IContratoRepository _repository;

        public ContratoService(IContratoRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<ContratoDto>> GetAllAsync()
            => await _repository.GetAllAsync();

        public async Task<ContratoDto?> GetByIdAsync(int id)
        {
            var contrato = await _repository.GetByIdAsync(id);
            if (contrato == null)
                throw new KeyNotFoundException("El contrato no existe ❌");

            return contrato;
        }

        public async Task<int> CreateAsync(CreateContratoDto dto)
        {
         
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateContratoDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("El contrato que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El contrato que intentas eliminar no existe ❌");

            return true;
        }
    }
}
