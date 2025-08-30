using Dapper;
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Data;
namespace Microservicio_RecursosHumanos.Repository
{
    public class PasswordResetsRepository : IPasswordResetsRepository
    {
        private readonly DapperContext _context;

        public PasswordResetsRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<int?> GetUsuarioIdByNombreAsync(string nombreUsuario)
        {
            var sql = "SELECT id_usuario FROM usuarios WHERE nombre_usuario = @NombreUsuario";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<int?>(sql, new { NombreUsuario = nombreUsuario });
        }

        public async Task CreatePasswordResetTokenAsync(int idUsuario, string token, DateTime expiracion)
        {
            var sql = @"INSERT INTO PasswordResets (id_usuario, token, expiracion, usado) 
                        VALUES (@IdUsuario, @Token, @Expiracion, 0)";
            using var connection = _context.CreateConnection();
            await connection.ExecuteAsync(sql, new { IdUsuario = idUsuario, Token = token, Expiracion = expiracion });
        }

        public async Task<PasswordResetCreateDto?> GetTokenAsync(string token)
        {
            var sql = @"SELECT id_usuario AS IdUsuario, token AS Token, expiracion AS Expiracion
                        FROM PasswordResets
                        WHERE token = @Token AND usado = 0";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<PasswordResetCreateDto>(sql, new { Token = token });
        }

        public async Task MarkTokenAsUsedAsync(string token)
        {
            var sql = "UPDATE PasswordResets SET usado = 1 WHERE token = @Token";
            using var connection = _context.CreateConnection();
            await connection.ExecuteAsync(sql, new { Token = token });
        }

        public async Task UpdatePasswordAsync(int idUsuario, string hashedPassword)
        {
            var sql = "UPDATE usuarios SET contrasena = @HashedPassword WHERE id_usuario = @IdUsuario";
            using var connection = _context.CreateConnection();
            await connection.ExecuteAsync(sql, new { HashedPassword = hashedPassword, IdUsuario = idUsuario });
        }
    }
}