using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface ICombustibleRepository
    {
        Task<IEnumerable<ConCombustibleDto>> ListadoConCombustibleREPO();
    }
}
