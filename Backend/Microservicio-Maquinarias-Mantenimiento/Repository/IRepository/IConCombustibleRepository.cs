using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IConCombustibleRepository
    {
        Task<IEnumerable<ConCombustibleDto>> ListadoConCombustibleREPO();
    }
}
