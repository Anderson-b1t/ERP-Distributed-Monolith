using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IMantenimientoService
    {
        Task<PagRespuestaDto<MantenimientoDto>> GetMantenimientosFiltradosPaginadosSER(int page,
        int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);
        Task<int> CreateRegMantenimientoSER(RegistroMantenimientoDto dto, string user);
        Task<IEnumerable<MantenimientoDto>> GetMantenimientosFiltradosParaExportarSER(
    string searchTerm, DateTime? fechaInicio, DateTime? fechaFin);

    }
}
