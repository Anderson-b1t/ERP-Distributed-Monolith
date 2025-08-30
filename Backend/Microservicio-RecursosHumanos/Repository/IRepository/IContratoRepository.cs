using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Repository.IRepository
{
    public interface IContratoRepository
    {
        Task<IEnumerable<ContratoDto>> GetAllAsync();
        Task<ContratoDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateContratoDto dto);
        Task<bool> UpdateAsync(int id, UpdateContratoDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
