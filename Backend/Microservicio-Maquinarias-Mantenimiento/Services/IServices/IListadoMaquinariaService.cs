using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IListadoMaquinariaService
    {
        Task<IEnumerable<MaquinariaDto>> GetPaginadoMaquinarias();
    }
}
