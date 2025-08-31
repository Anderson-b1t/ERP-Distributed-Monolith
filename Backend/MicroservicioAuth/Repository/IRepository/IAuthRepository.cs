using Microservicio_RecursosHumanos.Dtos;
using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Repository.IRepository
{
    public interface IAuthRepository
    {
        UsuariosDto? GetUsuarioByNombre(string nombreUsuario);
        void LogLogin(int idUsuario, bool exito, string ip);
        Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto);
    }
}
