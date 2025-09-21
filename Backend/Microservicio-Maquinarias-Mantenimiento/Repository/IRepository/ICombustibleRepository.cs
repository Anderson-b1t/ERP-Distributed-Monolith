using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface ICombustibleRepository
    {
        Task<IEnumerable<CombustibleDto>> ListadoCombustibleREPO();
        Task<int> CreateNewRegConCombustible(RegConCombustibleDto dto, string user);
    }
}
