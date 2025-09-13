namespace Microservicio_Inventarios_Bienes.Service.IService
{
    using Microservicio_Inventarios_Bienes.Dtos;

    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IAsignarBienService
    {
        Task<IEnumerable<AsignarBienDto>> GetAllAsync();
        Task<AsignarBienDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateAsignarBienDto dto, string usuario);
        Task<bool> UpdateAsync(int id, UpdateAsignarBienDto dto);
        Task<bool> DeleteAsync(int id);
    }

}
