using Dapper;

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
            var sql = @"SELECT id_usuario AS IdUsuario, nombre_usuario AS NombreUsuario, rol AS Rol, contrasena,
               id_empleado AS IdEmpleado, id_area AS IdArea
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

            // Convertir tipos para GenerateToken
            int idEmpleado = (int)usuario.IdEmpleado;
            int? idArea = usuario.IdArea == null ? (int?)null : (int)usuario.IdArea;

            // 🚨 Generar JWT
            string token = TokenService.GenerateToken(
                usuario.IdUsuario,
                usuario.NombreUsuario,
                usuario.Rol,
                idEmpleado,
                idArea
            );

            return new LoguinResponseDto
            {
                IdUsuario = usuario.IdUsuario,
                NombreUsuario = usuario.NombreUsuario,
                Rol = usuario.Rol,
                IdEmpleado = idEmpleado,
                IdArea = idArea,
                Token = token
            };
        }




    }
}