using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class MaquinariaService : IMaquinariaService
    {
        private readonly IMaquinariaRepository _repository;

        public MaquinariaService(IMaquinariaRepository rep)
        {
            _repository = rep;

        }

        public async Task<IEnumerable<MaquinariaDto>> GetOnlylistMaquinarias()
        {
            return await _repository.ListadoMaquinaria();
        }

        // ✅ Servicio paginado y filtrado

        public async Task<PaginacionRespuesta<MaquinariaDto>> PaginadoMaquinariasAsync(
            int page, int pageSize, string searchTerm)
        {
            return await _repository.ListadoMaquinariaAsync(page, pageSize, searchTerm);
        }


        public async Task<int> CreateMaquinariaSER(RegistroMaquinariaDto dto, string user)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateNuevaMaquinaria(dto, user);
        }

        public async Task<RegistroMaquinariaDto?> GetMaquinariaByIdSER(int id)
        {
            return await _repository.GetMaquinariaByIdREPO(id);
        }

        public async Task<bool> UpdateMaquinariaSER(int id, RegistroMaquinariaDto dto, string user)
        {
            return await _repository.UpdateMaquinariaREPO(id, dto, user);
        }
        public async Task<bool> DeleteMaquinariaSER(int id,string usuario)
        {
            return await _repository.DeleteMaquinariaREPO(id,usuario);
          

        }
    }
}
