using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace MicroservicioAuth.Service
{
    public static class TokenService
    {
        private static string SecretKey = "EstaEsUnaClaveSuperSecretaConMasDe32Chars!"; // O usa la configuración de tu archivo json
        private static string Issuer = "MicroservicioAuth";
        private static string Audience = "ERP-IndustriaMadRichar&Dominick";
        private static int ExpirationMinutes = 50;

        public static string GenerateToken(int idUsuario, string nombreUsuario, string rol)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(SecretKey);

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(new[]
                {
                    new Claim(ClaimTypes.NameIdentifier, idUsuario.ToString()),
                    new Claim(ClaimTypes.Name, nombreUsuario),
                    new Claim(ClaimTypes.Role, rol)
                }),
                Expires = DateTime.UtcNow.AddMinutes(ExpirationMinutes),
                Issuer = Issuer,   // Se configura aquí
                Audience = Audience,   // Se configura aquí
                SigningCredentials = new SigningCredentials(
                    new SymmetricSecurityKey(key),
                    SecurityAlgorithms.HmacSha256Signature
                )
            };

            var token = tokenHandler.CreateToken(tokenDescriptor);
            return tokenHandler.WriteToken(token);
        }
    }
}
