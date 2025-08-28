namespace Microservicio_Inventarios_Bienes.Service.IService
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IMovimientosStockService
    {
        Task<IEnumerable<MovimientosStockDto>> GetAllAsync();
        Task<MovimientosStockDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateMovimientosStockDto dto);
        Task<bool> UpdateAsync(int id, UpdateMovimientosStockDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
