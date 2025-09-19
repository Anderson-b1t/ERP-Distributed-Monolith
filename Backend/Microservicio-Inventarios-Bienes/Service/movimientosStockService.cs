using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class movimientosStockService : ImovimientosStockService
    {
        private readonly ImovimientosStockRepository _repository;

        public movimientosStockService(ImovimientosStockRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<movimientosStockDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<movimientosStockDto?> GetByIdAsync(int idMovimiento)
        {
            return await _repository.GetByIdAsync(idMovimiento);
        }

        public async Task<int> CreateAsync(MovimientosStockCreateDto dto)
        {
            // Aquí podrías meter validaciones adicionales antes de guardar
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(movimientosStockDto dto)
        {
            return await _repository.UpdateAsync(dto);
        }

        public async Task<bool> DeleteAsync(int idMovimiento)
        {
            return await _repository.DeleteAsync(idMovimiento);
        }
    }
}
