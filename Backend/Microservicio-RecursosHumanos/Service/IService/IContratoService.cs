using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Service.IService
{
    public interface IContratoService
    {
        Task<IEnumerable<ContratoDto>> GetAllAsync();
        Task<ContratoDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateContratoDto dto);
        Task<bool> UpdateAsync(int id, UpdateContratoDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
