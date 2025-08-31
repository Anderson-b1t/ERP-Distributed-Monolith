using Dapper;
using Microservicio_RecursosHumanos.Dtos;
using MicroservicioAuth.Data;
using MicroservicioAuth.Dto;
using MicroservicioAuth.Repository.IRepository;
using MicroservicioAuth.Service;
using Microsoft.Data.SqlClient;

namespace MicroservicioAuth.Repository
{
    public class AuthRepository: IAuthRepository
    {
        private readonly DapperContext _context;

        public AuthRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto)
        {
            var sql = @"SELECT id_usuario AS IdUsuario, nombre_usuario AS NombreUsuario, rol AS Rol, contrasena
                        FROM usuarios
                        WHERE nombre_usuario = @NombreUsuario";

            using var connection = _context.CreateConnection();
            var usuario = await connection.QueryFirstOrDefaultAsync<dynamic>(sql, new { dto.NombreUsuario });

            if (usuario == null)
                return null;

            // Validar contraseña (asumiendo hash con BCrypt)
            bool validPassword = BCrypt.Net.BCrypt.Verify(dto.Contrasena, usuario.contrasena);
            if (!validPassword)
                return null;

            // 🚨 Generar JWT
            string token = TokenService.GenerateToken(usuario.IdUsuario, usuario.NombreUsuario, usuario.Rol);

            return new LoguinResponseDto
            {
                IdUsuario = usuario.IdUsuario,
                NombreUsuario = usuario.NombreUsuario,
                Rol = usuario.Rol,
                Token = token
            };
        }
    
    
    
    
    }
}