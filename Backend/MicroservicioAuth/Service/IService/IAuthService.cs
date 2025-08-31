using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Service.IService
{
    public interface IAuthService
    {
        string? Login(string nombreUsuario, string contrasena, string ip);

        Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto);
    }
}
