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

        public async Task<int> CreateRepuestoSER(RegistroRepuestoDto dto, string user)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateNuevoRepuesto(dto, user);
        }

        public async Task<RegistroRepuestoDto?> GetRepuestoByIdSER(int id)
        {
            return await _repository.GetRepuestoByIdREPO(id);
        }

        public async Task<bool> UpdateRepuestoSER(int id, RegistroRepuestoDto dto, string user)
        {
            return await _repository.UpdateRepuestoREPO(id, dto, user);
        }
        public async Task<bool> DeleteRepuestoSER(int id, string usuario)
        {
            return await _repository.DeleteRepuestoREPO(id, usuario);


        }


    }
}
