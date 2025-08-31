using MicroservicioAuth.Dto;
using MicroservicioAuth.Repository.IRepository;
using MicroservicioAuth.Service.IService;

namespace MicroservicioAuth.Service
{
    public class LoginLogsService : ILoginLogsService
    {
        private readonly ILoginLogsRepository _repository;

        public LoginLogsService(ILoginLogsRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<LoginLogDto>> GetLogsUsuarioAsync(int idUsuario)
        {
            return await _repository.GetLoginLogsByUsuarioAsync(idUsuario);
        }

        public async Task RegistrarLogAsync(LoginLogDto log)
        {
            await _repository.AddLoginLogAsync(log);
        }
    }
}