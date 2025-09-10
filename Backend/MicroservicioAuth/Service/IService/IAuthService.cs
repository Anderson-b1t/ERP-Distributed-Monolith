using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Service.IService
{
    public interface IAuthService
    {

      
        Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto);
    }
}
