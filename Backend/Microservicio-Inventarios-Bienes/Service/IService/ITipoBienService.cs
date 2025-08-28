namespace Microservicio_Inventarios_Bienes.Service.IService
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface ITipoBienService
    {
        Task<IEnumerable<TipoBienDto>> GetAllAsync();
        Task<TipoBienDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateTipoBienDto dto);
        Task<bool> UpdateAsync(int id, UpdateTipoBienDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
