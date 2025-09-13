using Microservicio_Infraestructura.Dto;

namespace Microservicio_Infraestructura.IService
{
    public interface IPuntoVentaService
    {
        Task<IEnumerable<PuntoVentaDto>> GetAllAsync();
        Task<PuntoVentaDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(PuntoVentaDto dto);
        Task<bool> UpdateAsync(PuntoVentaDto dto);
        Task<bool> DeleteAsync(int id);
    }
}
