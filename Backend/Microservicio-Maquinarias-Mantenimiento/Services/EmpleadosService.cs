using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class EmpleadosService: IEmpleadosService
    {
        private readonly IEmpleadosRepository _repository;

        public EmpleadosService(IEmpleadosRepository rep)
        {
            _repository = rep;

        }
        public async Task<IEnumerable<EmpleadosDto>> SoloListadoEmpleadosSER()
        {
            return await _repository.SoloListadoEmpleados();

        }
    }
}
