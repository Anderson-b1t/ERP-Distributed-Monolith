using MicroservicioAuth.Dto;
using MicroservicioAuth.Repository.IRepository;
using MicroservicioAuth.Service.IService;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace MicroservicioAuth.Service
{
    public class AuthService : IAuthService
    {
        private readonly IAuthRepository _repository;
        private readonly IConfiguration _config;

        public AuthService(IAuthRepository repository, IConfiguration config)
        {
            _repository = repository;
            _config = config;
        }

        public string? Login(string nombreUsuario, string contrasena, string ip)
        {
            var usuario = _repository.GetUsuarioByNombre(nombreUsuario); // ✅ usar _repository
            if (usuario == null || !BCrypt.Net.BCrypt.Verify(contrasena, usuario.Contrasena))
            {
                if (usuario != null)
                    _repository.LogLogin(usuario.Id_Usuario, false, ip);
                return null;
            }

            // Generar JWT
            var key = Encoding.ASCII.GetBytes(_config["Jwt:Key"]!);
            var claims = new[]
            {
        new Claim("idUsuario", usuario.Id_Usuario.ToString()),
        new Claim(ClaimTypes.Name, usuario.Nombre_Usuario),
        new Claim(ClaimTypes.Role, usuario.Rol)
    };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(Convert.ToDouble(_config["Jwt:ExpireMinutes"])),
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature),
                Issuer = _config["Jwt:Issuer"],
                Audience = _config["Jwt:Audience"]
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);

            // Registrar login exitoso
            _repository.LogLogin(usuario.Id_Usuario, true, ip);

            return tokenHandler.WriteToken(token);
        }

        public Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto)
        {
            return _repository.AuthenticateAsync(dto);
        }
    }
}