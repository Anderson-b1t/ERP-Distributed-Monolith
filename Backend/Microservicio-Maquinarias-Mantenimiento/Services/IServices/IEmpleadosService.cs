using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Services.IServices
{
    public interface IEmpleadosService
    {
        Task<IEnumerable<EmpleadosDto>> SoloListadoEmpleadosSER();
    }
}
