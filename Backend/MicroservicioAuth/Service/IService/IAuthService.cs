using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Service.IService
{
    public interface IAuthService
    {

       string GenerateToken(int idUsuario, string nombreUsuario, string rol);
        Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto);
    }
}
