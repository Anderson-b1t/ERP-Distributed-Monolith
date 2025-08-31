using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Service.IService
{
    public interface ILoginLogsService
    {
        Task<IEnumerable<LoginLogDto>> GetLogsUsuarioAsync(int idUsuario);
        Task RegistrarLogAsync(LoginLogDto log);
    }
}
