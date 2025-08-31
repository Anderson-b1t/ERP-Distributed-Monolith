using Microservicio_RecursosHumanos.Dtos;
using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Repository.IRepository
{
    public interface IAuthRepository
    {
     
        Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto);
        
    }
}
