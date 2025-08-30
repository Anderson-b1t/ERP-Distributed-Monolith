using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_RecursosHumanos.Service.IService
{
    public interface IPasswordResetsService
    {
        Task<PasswordResetResponseDto?> RequestPasswordResetAsync(PasswordResetDto dto);
        Task<bool> ResetPasswordAsync(string token, string nuevaContrasena);

    }
}
