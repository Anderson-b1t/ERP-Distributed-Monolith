using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IStockHistorialRepository
    {
        Task<int> InsertAsync(StockHistorialDto historial);
        Task<StockHistorialDto?> GetByIdAsync(int id);
        Task<IEnumerable<StockHistorialDto>> GetAllAsync();
    }
}
