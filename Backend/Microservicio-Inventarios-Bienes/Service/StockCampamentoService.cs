using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class StockCampamentoService : IStockCampamentoService
    {
        private readonly IStockCampamentoRepository _repository;

        public StockCampamentoService(IStockCampamentoRepository repository)
        {
            _repository = repository;
        }

        // 1. Listar stock por almacén
        public async Task<IEnumerable<StockCampamento>> GetStockPorAlmacenAsync(int idAlmacen)
        {
            return await _repository.GetStockPorAlmacenAsync(idAlmacen);
        }

        // 2. Obtener stock de un bien en un almacén
        public async Task<StockCampamento?> GetStockPorBienAsync(int idBien, int idAlmacen)
        {
            return await _repository.GetStockPorBienAsync(idBien, idAlmacen);
        }

        // 3. Insertar stock (si no existe)
        public async Task<int> InsertarStockAsync(StockCampamento stock)
        {
            return await _repository.InsertarStockAsync(stock);
        }

        // 4. Actualizar stock (sumar/restar)
        public async Task<bool> ActualizarStockAsync(int idBien, int idAlmacen, int cantidad)
        {
            return await _repository.ActualizarStockAsync(idBien, idAlmacen, cantidad);
        }
    }
}
