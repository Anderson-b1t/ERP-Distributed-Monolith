namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface ITipoBienRepository
    {
        Task<IEnumerable<TipoBienDto>> GetAllAsync();
        Task<TipoBienDto?> GetByIdAsync(int id);
        Task<TipoBienDto> CreateAsync(CreateTipoBienDto dto);
        Task<bool> UpdateAsync(int id, UpdateTipoBienDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
