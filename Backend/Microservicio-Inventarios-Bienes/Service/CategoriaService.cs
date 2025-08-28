using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class CategoriaService : ICategoriaService
    {
        private readonly ICategoriaRepository _repository;
        public CategoriaService(ICategoriaRepository repository) => _repository = repository;

        public Task<int> CreateAsync(CreateCategoriaDto dto)
            => _repository.CreateAsync(dto);

        public Task<IEnumerable<CategoriaDto>> GetAllAsync()
            => _repository.GetAllAsync();

        public Task<CategoriaDto?> GetByIdAsync(int id)
            => _repository.GetByIdAsync(id);

        public async Task<bool> UpdateAsync(int id, UpdateCategoriaDto dto)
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
