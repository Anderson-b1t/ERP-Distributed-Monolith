using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IMantenimientoRepository
    {
        Task<PagRespuestaDto<MantenimientoDto>> GetMantenimientosFiltradosPaginadosREPO(
                    int page, int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);
    }
}
