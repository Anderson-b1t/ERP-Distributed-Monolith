using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class MantenimientoService: IMantenimientoService
    {
        private readonly IMantenimientoRepository _repository;

        public MantenimientoService(IMantenimientoRepository rep)
        {
            _repository = rep;

        }
        public async Task<PagRespuestaDto<MantenimientoDto>> GetMantenimientosFiltradosPaginadosSER(int page,
        int pageSize,string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            return await _repository.GetMantenimientosFiltradosPaginadosREPO(page, pageSize, searchTerm,fechaInicio,fechaFin);
        }
        public async Task<int> CreateRegMantenimientoSER(RegistroMantenimientoDto dto, string user)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateRegMantenimientoREPO(dto, user);
        }
        public async Task<IEnumerable<MantenimientoDto>> GetMantenimientosFiltradosParaExportarSER(
             string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            var registros = await _repository.GetMantenimientosFiltradosParaExportarREPO(searchTerm, fechaInicio, fechaFin);
            return registros;
        }

    }
}
