namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IStockRepository
    {
        Task<IEnumerable<StockDto>> GetAllAsync();
        Task<StockDto?> GetByIdAsync(int id);
        Task<StockDto?> GetByBienIdAsync(int idBien);
        Task<int> CreateAsync(CreateStockDto dto);
        Task<bool> UpdateStockAsync(int idStock, UpdateStockDto dto, string usuario);
        Task<bool> DeleteAsync(int id);
       
    }

}
