using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository
{
    public interface IHorariosRepository
    {
        Task<IEnumerable<HorarioDto>> GetAllAsync();
        Task<HorarioDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateHorarioDto dto);
        Task<bool> UpdateAsync(int id, UpdateHorarioDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
