using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class RepuestoInsumoService: IRepuestoInsumoService
    {
        private readonly IRepuestoInsumoRepository _repository;

        public RepuestoInsumoService(IRepuestoInsumoRepository rep)
        {
            _repository = rep;

        }
        public async Task<PagRespuestaDto<RepuestoInsumoDto>> PagRepuestoInsumoSER(
            int page, int pageSize, string searchTerm) 
        {
            return await _repository.ListFiltroPaginacionREPO( page, pageSize, searchTerm);

        }
        public async Task<IEnumerable<RepuestoInsumoDto>> SoloListadoRepuestosSER()
        {
            return await _repository.SoloListadoRepuestosInsumos();

        }


    }
}
