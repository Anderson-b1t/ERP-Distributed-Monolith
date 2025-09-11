namespace Microservicio_Inventarios_Bienes.Service.IService
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IStockService
    {
        Task<IEnumerable<StockDto>> GetAllAsync();
        Task<StockDto?> GetByIdAsync(int id);
        Task<StockDto?> GetByBienIdAsync(int idBien);
        Task<int> CreateAsync(CreateStockDto dto);
        Task<bool> UpdateStockAsync(int idStock, UpdateStockDto dto, string usuario);
        Task<bool> DeleteAsync(int id);
    }

}
