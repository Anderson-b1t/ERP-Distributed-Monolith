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

        public static string GenerateToken(int idUsuario, string nombreUsuario, string rol, int idEmpleado, int? idArea, int? idAlmacen = null)
        {
            var tokenHandler = new JwtSecurityTokenHandler();
            var key = Encoding.ASCII.GetBytes(SecretKey);

            var claims = new List<Claim>
    {
        new Claim(ClaimTypes.NameIdentifier, idUsuario.ToString()),
        new Claim(ClaimTypes.Name, nombreUsuario),
        new Claim(ClaimTypes.Role, rol),
        new Claim("id_empleado", idEmpleado.ToString())
    };

            if (idArea.HasValue)
                claims.Add(new Claim("id_area", idArea.Value.ToString()));

            if (idAlmacen.HasValue)
                claims.Add(new Claim("id_almacen", idAlmacen.Value.ToString())); 

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddMinutes(ExpirationMinutes),
                Issuer = Issuer,
                Audience = Audience,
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
