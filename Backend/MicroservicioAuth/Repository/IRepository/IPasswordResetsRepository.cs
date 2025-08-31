

using MicroservicioAuth.Dto;

namespace MicroservicioAuth.Repository.IRepository
{
    public interface IPasswordResetsRepository
    {
        Task<int?> GetUsuarioIdByNombreAsync(string nombreUsuario);
        Task CreatePasswordResetTokenAsync(int idUsuario, string token, DateTime expiracion);
        Task<PasswordResetCreateDto?> GetTokenAsync(string token);
        Task MarkTokenAsUsedAsync(string token);
        Task UpdatePasswordAsync(int idUsuario, string hashedPassword);
    }
}
