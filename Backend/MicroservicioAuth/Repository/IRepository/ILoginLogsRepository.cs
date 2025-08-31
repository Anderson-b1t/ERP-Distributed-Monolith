using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Repository.IRepository
{
    public interface ILoginLogsRepository
    {
        Task<IEnumerable<LoginLogDto>> GetLoginLogsByUsuarioAsync(int idUsuario);
        Task AddLoginLogAsync(LoginLogDto log);
    }
}
