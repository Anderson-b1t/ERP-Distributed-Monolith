using Microservicio_Inventarios_Bienes.Models;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IStockCampamentoRepository
    {
        Task<IEnumerable<StockCampamento>> GetStockPorAlmacenAsync(int idAlmacen);
        Task<StockCampamento?> GetStockPorBienAsync(int idBien, int idAlmacen);
        Task<int> InsertarStockAsync(StockCampamento stock);
        Task<bool> ActualizarStockAsync(int idBien, int idAlmacen, int cantidad);
    }
}
