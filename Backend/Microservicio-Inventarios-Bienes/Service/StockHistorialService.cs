using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class StockHistorialService : IStockHistorialService
    {
        private readonly IStockHistorialRepository _repository;

        public StockHistorialService(IStockHistorialRepository repository)
        {
            _repository = repository;
        }

        // ✅ Registrar un historial
        public async Task<int> InsertAsync(StockHistorialDto historial)
        {
            return await _repository.InsertAsync(historial);
        }

        // ✅ Obtener historial por Id
        public async Task<StockHistorialDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        // ✅ Listar todo el historial
        public async Task<IEnumerable<StockHistorialDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }
    }
}
