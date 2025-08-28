namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IMovimientosStockRepository
    {
        Task<IEnumerable<MovimientosStockDto>> GetAllAsync();
        Task<MovimientosStockDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateMovimientosStockDto dto);
        Task<bool> UpdateAsync(int id, UpdateMovimientosStockDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
