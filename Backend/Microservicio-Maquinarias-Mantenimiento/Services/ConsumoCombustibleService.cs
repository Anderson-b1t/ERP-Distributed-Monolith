using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class ConsumoCombustibleService: IConsumoCombustibleService
    {
        private readonly IConsumoCombustibleRepository _repository;

        public ConsumoCombustibleService(IConsumoCombustibleRepository rep)
        {
            _repository = rep;

        }
        public async Task<int> CreateRegConCombustibleSER(RegConCombustibleDto dto, string user)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateNewRegConCombustible(dto, user);
        }

        public async Task<PagRespuestaDto<ConCombustibleDto>> PagConCombustibleSER(int page,
        int pageSize,string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            return await _repository.ListPagConCombustible(page, pageSize, searchTerm, fechaInicio, fechaFin);
        }

        public async Task<IEnumerable<ConCombustibleDto>> GetConCombustibleFiltradosParaExportarSER(
        string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            var registros = await _repository.GetConCombustibleFiltradosParaExportarREPO(searchTerm, fechaInicio, fechaFin);
            return registros;
        }
    }
}
