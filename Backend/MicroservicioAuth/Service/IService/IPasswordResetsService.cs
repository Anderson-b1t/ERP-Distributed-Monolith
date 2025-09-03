using MicroservicioAuth.Dto;
using System.Threading.Tasks;

namespace MicroservicioAuth.Service.IService
{
    public interface IPasswordResetsService
    {
        Task<PasswordResetResponseDto?> RequestPasswordResetAsync(PasswordResetDto dto);

        Task<PasswordResetResponseDto?> GenerateResetTokenAsync(PasswordResetDto dto);
        Task<bool> ResetPasswordAsync(string token, string nuevaContrasena);
    }
}
