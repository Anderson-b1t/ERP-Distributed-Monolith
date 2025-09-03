using MicroservicioAuth.Dto;
using MicroservicioAuth.Repository.IRepository;
using MicroservicioAuth.Service.IService;
using BCrypt.Net;

namespace MicroservicioAuth.Service
{
    public class PasswordResetsService: IPasswordResetsService
    {
        private readonly IPasswordResetsRepository  _repository;

        public PasswordResetsService(IPasswordResetsRepository repository)
        {
            _repository = repository;
        }
        //  Generar un token de reseteo
        public async Task<PasswordResetResponseDto?> GenerateResetTokenAsync(PasswordResetDto dto)
        {
            var userId = await _repository.GetUserIdByUsernameAsync(dto.NombreUsuario);
            if (userId == null) return null;

            var token = Guid.NewGuid().ToString("N");
            var expiracion = DateTime.UtcNow.AddHours(1);

            var createDto = new PasswordResetCreateDto
            {
                IdUsuario = userId.Value,
                Token = token,
                Expiracion = expiracion
            };

            await _repository.CreateResetTokenAsync(createDto);

            return new PasswordResetResponseDto
            {
                Token = token,
                Expiracion = expiracion,
                Usado = false
            };
        }

        public async Task<PasswordResetResponseDto?> RequestPasswordResetAsync(PasswordResetDto dto)
        {
            var userId = await _repository.GetUserIdByUsernameAsync(dto.NombreUsuario);
            if (userId == null) return null;

            var token = Guid.NewGuid().ToString("N");
            var expiracion = DateTime.UtcNow.AddHours(1);

            var createDto = new PasswordResetCreateDto
            {
                IdUsuario = userId.Value,
                Token = token,
                Expiracion = expiracion
            };

            await _repository.CreateResetTokenAsync(createDto);

            return new PasswordResetResponseDto
            {
                Token = token,
                Expiracion = expiracion,
                Usado = false
            };
        }


        //  Resetear la contraseña con el token
        public async Task<bool> ResetPasswordAsync(string token, string nuevaContrasena)
        {
            var tokenData = await _repository.GetResetTokenAsync(token);

            if (tokenData == null || tokenData.Usado || tokenData.Expiracion < DateTime.UtcNow)
                return false;

            //  Encriptar la nueva contraseña con BCrypt
            var hashedPassword = BCrypt.Net.BCrypt.HashPassword(nuevaContrasena);

            //  Actualizar contraseña
            var updated = await _repository.UpdatePasswordAsync(token, hashedPassword);
            if (!updated) return false;

            //  Marcar token como usado
            await _repository.MarkTokenAsUsedAsync(token);

            return true;
        }
    }
}