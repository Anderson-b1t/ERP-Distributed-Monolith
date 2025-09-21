using Microservicio_Inventarios_Bienes.Models;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface IStockCampamentoService
    {
        Task<IEnumerable<StockCampamento>> GetStockPorAlmacenAsync(int idAlmacen);
        Task<StockCampamento?> GetStockPorBienAsync(int idBien, int idAlmacen);
        Task<int> InsertarStockAsync(StockCampamento stock);
        Task<bool> ActualizarStockAsync(int idBien, int idAlmacen, int cantidad);
    }
}
