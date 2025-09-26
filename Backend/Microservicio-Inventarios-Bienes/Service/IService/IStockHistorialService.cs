using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface IStockHistorialService
    {
        Task<int> InsertAsync(StockHistorialDto historial);
        Task<StockHistorialDto?> GetByIdAsync(int id);
        Task<IEnumerable<StockHistorialDto>> GetAllAsync();
    }
}
