using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class AsignacionMaquinaService : IAsignacionMaquinaService
    {
        private readonly IAsignacionMaquinaRepository _repository;

        public AsignacionMaquinaService(IAsignacionMaquinaRepository rep)
        {
            _repository = rep;

        }
        public async Task<PagRespuestaDto<HistorialAsignacionDto>> GetPagHistorialAsignacionSER(int page,
            int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            return await _repository.GetHistorialAsignacionFiltradosPaginadosREPO(page, pageSize, searchTerm, fechaInicio, fechaFin);
        }
        public async Task<IEnumerable<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosParaExportarSER(
     string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            var registros = await _repository.GetHistorialAsignacionFiltradosParaExportarREPO(searchTerm, fechaInicio, fechaFin);
            return registros;
        }
        public async Task<IEnumerable<AlmacenDto>> GetListAlmacenSER()
        {
            var registros = await _repository.GetListAlmacenREPO();
            return registros;
        }

        public async Task<int> CreateAsignacionMaquinaSER(CrearAsignarMaquinaDto dto, string user)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateAsignacionMaquinaREPO(dto, user);
        }
    }
}
