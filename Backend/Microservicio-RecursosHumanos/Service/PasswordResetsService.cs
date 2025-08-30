
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Service.IService;
using BCrypt.Net;

namespace Microservicio_RecursosHumanos.Service
{
    public class PasswordResetsService: IPasswordResetsService
    {
        private readonly IPasswordResetsRepository _repository;

        public PasswordResetsService(IPasswordResetsRepository repository)
        {
            _repository = repository;
        }

        public async Task<PasswordResetResponseDto?> RequestPasswordResetAsync(PasswordResetDto dto)
        {
            var usuarioId = await _repository.GetUsuarioIdByNombreAsync(dto.NombreUsuario);
            if (usuarioId == null) return null;

            var token = Guid.NewGuid().ToString(); // token único
            var expiracion = DateTime.UtcNow.AddHours(1); // válido 1 hora

            await _repository.CreatePasswordResetTokenAsync(usuarioId.Value, token, expiracion);

            return new PasswordResetResponseDto
            {
                Token = token,
                Expiracion = expiracion,
                Usado = false
            };
        }

        public async Task<bool> ResetPasswordAsync(string token, string nuevaContrasena)
        {
            var tokenDto = await _repository.GetTokenAsync(token);
            if (tokenDto == null || tokenDto.Expiracion < DateTime.UtcNow)
                return false;

            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(nuevaContrasena);

            await _repository.UpdatePasswordAsync(tokenDto.IdUsuario, hashedPassword);
            await _repository.MarkTokenAsUsedAsync(token);

            return true;
        }
    }
}