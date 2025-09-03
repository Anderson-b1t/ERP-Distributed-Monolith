
using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Repository.IRepository
{
    public interface IPasswordResetsRepository
    {
        Task<int?> GetUserIdByUsernameAsync(string nombreUsuario);
        Task<int> CreateResetTokenAsync(PasswordResetCreateDto dto);
        Task<PasswordResetResponseDto?> GetResetTokenAsync(string token);
        Task<bool> MarkTokenAsUsedAsync(string token);

        Task<bool> UpdatePasswordAsync(string token, string nuevaContrasenaHash);

    }
}
