using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IConRepuestosService
    {
        Task<PagRespuestaDto<ConRepuestosDto>> PagConRepuestosSER(int page = 1,
                     int pageSize = 10,
                     string searchTerm = "",
                     bool filtrarStockBajo = false);
    }
}
