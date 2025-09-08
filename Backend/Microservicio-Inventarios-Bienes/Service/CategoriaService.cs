using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class CategoriaService : ICategoriaService
    {
        private readonly ICategoriaRepository _repository;

        public CategoriaService(ICategoriaRepository repository)
        {
            _repository = repository;
        }

        public Task<IEnumerable<CategoriaDto>> GetAllAsync()
            => _repository.GetAllAsync();

        public async Task<CategoriaDto?> GetByIdAsync(int id)
        {
            var categoria = await _repository.GetByIdAsync(id);
            if (categoria == null)
                throw new KeyNotFoundException($"La categoría con id {id} no existe ❌");
            return categoria;
        }

        public Task<int> CreateAsync(CreateCategoriaDto dto)
            => _repository.CreateAsync(dto);

        public async Task<bool> UpdateAsync(int id, UpdateCategoriaDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException($"No se encontró la categoría con id {id} para actualizar ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException($"No se encontró la categoría con id {id} para eliminar ❌");

            return true;
        }

        public Task<bool> TieneBienesAsociadosAsync(int idCategoria)
            => _repository.TieneBienesAsociadosAsync(idCategoria);
    }
}
