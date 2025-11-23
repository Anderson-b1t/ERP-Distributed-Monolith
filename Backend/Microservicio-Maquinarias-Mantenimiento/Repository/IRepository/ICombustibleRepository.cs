using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface ICombustibleRepository
    {
        Task<IEnumerable<CombustibleDto>> ListadoCombustibleREPO();
        Task<int> CreateNuevoCombustible(RegistroCombustibleDto dto, string user);
        Task<RegistroCombustibleDto?> GetCombustibleByIdREPO(int id);
        Task<bool> DeleteCombustibleREPO(int id, string usuario);
        Task<bool> UpdateCombustibleREPO(int id, RegistroCombustibleDto dto, string user);

    }
}
