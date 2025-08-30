using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Service.IService
{
    public interface IPermisosService
    {
        Task<IEnumerable<PermisosDto>> GetAllAsync();
        Task<PermisosDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreatePermisoDto dto);
        Task<bool> UpdateAsync(int id, UpdatePermisoDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
