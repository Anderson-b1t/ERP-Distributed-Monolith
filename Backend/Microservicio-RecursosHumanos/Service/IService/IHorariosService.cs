using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Service.IService
{
    public interface IHorariosService
    {
        Task<IEnumerable<HorarioDto>> GetAllAsync();
        Task<HorarioDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateHorarioDto dto);
        Task<bool> UpdateAsync(int id, UpdateHorarioDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
