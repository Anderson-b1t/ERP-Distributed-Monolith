using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface ImovimientosStockService
    {
        Task<IEnumerable<movimientosStockDto>> GetAllAsync();
        Task<movimientosStockDto?> GetByIdAsync(int idMovimiento);
        Task<int> CreateAsync(MovimientosStockCreateDto dto);
        Task<bool> UpdateAsync(movimientosStockDto dto);
        Task<bool> DeleteAsync(int idMovimiento);
    }
}
