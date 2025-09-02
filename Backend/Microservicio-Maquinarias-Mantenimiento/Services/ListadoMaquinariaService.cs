using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class ListadoMaquinariaService: IListadoMaquinariaService
    {
        private readonly IMaquinariaRepository _reporsitory;

        public ListadoMaquinariaService(IMaquinariaRepository rep) { 
            _reporsitory = rep; 
        
        }

        public async Task<IEnumerable<MaquinariaDto>> GetPaginadoMaquinarias()
        {
            return await _reporsitory.ListadoMaquinaria();
        }
    }
}
