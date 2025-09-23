using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class ControlStockCategoriaService : IControlStockCategoriaService
    {
        private readonly IControlStockCategoriaRepository _repository;

        public ControlStockCategoriaService(IControlStockCategoriaRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<ControlStockCategoriaDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<ControlStockCategoriaDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(CreateControlStockCategoriaDto dto)
        {
            return await _repository.CreateAsync(dto);
        }

        public async Task<int> UpdateAsync(UpdateControlStockCategoriaDto dto)
        {
            return await _repository.UpdateAsync(dto);
        }

        public async Task<int> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }
}
