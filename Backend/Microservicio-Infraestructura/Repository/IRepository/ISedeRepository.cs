using Microservicio_Infraestructura.Dto;

namespace Microservicio_Infraestructura.IRepository
{
    public interface ISedeRepository
    {
        Task<IEnumerable<SedeDto>> GetAllAsync();
        Task<SedeDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(SedeDto dto);
        Task<bool> UpdateAsync(SedeDto dto);
        Task<bool> DeleteAsync(int id);
        Task<IEnumerable<SedeDto>> GetByTipoSedeAsync(int idTipo);

        Task<IEnumerable<SedeDto>> GetSedesWithTipoAsync();
        Task<SedeDto?> GetByAlmacenIdAsync(int idAlmacen);
    }
}
