using Dapper;
using MicroservicioAuth.Data;
using MicroservicioAuth.Dto;
using MicroservicioAuth.Repository.IRepository;

namespace MicroservicioAuth.Repository
{
    public class PasswordResetsRepository : IPasswordResetsRepository
    {
        private readonly DapperContext _context;

        public PasswordResetsRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<int?> GetUserIdByUsernameAsync(string nombreUsuario)
        {
            using var conn = _context.CreateConnection();
            var sql = "SELECT id_usuario FROM usuarios WHERE nombre_usuario = @NombreUsuario AND estado = 'Activo';";
            return await conn.QueryFirstOrDefaultAsync<int?>(sql, new { NombreUsuario = nombreUsuario });
        }

        //  Crear token en PasswordResets
        public async Task<int> CreateResetTokenAsync(PasswordResetCreateDto dto)
        {
            using var conn = _context.CreateConnection();
            var sql = @"
                INSERT INTO PasswordResets (id_usuario, token, expiracion, usado)
                VALUES (@IdUsuario, @Token, @Expiracion, 0);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            return await conn.QuerySingleAsync<int>(sql, dto);
        }

        //  Obtener token para validación
        public async Task<PasswordResetResponseDto?> GetResetTokenAsync(string token)
        {
            using var conn = _context.CreateConnection();
            var sql = @"
                SELECT token, expiracion, usado
                FROM PasswordResets
                WHERE token = @Token;";

            return await conn.QueryFirstOrDefaultAsync<PasswordResetResponseDto>(sql, new { Token = token });
        }

        //  Marcar como usado
        public async Task<bool> MarkTokenAsUsedAsync(string token)
        {
            using var conn = _context.CreateConnection();
            var sql = "UPDATE PasswordResets SET usado = 1 WHERE token = @Token;";
            var rows = await conn.ExecuteAsync(sql, new { Token = token });
            return rows > 0;
        }

        public async Task<bool> UpdatePasswordAsync(string token, string nuevaContrasenaHash)
        {
            using var conn = _context.CreateConnection();

            // obtenemos el id_usuario desde el token
            var sqlUser = @"SELECT id_usuario FROM PasswordResets WHERE token = @Token;";
            var idUsuario = await conn.QueryFirstOrDefaultAsync<int?>(sqlUser, new { Token = token });
            if (idUsuario == null) return false;

            var sql = @"UPDATE usuarios SET contrasena = @NuevaContrasena WHERE id_usuario = @IdUsuario;";
            var rows = await conn.ExecuteAsync(sql, new { IdUsuario = idUsuario.Value, NuevaContrasena = nuevaContrasenaHash });
            return rows > 0;
        }
    }
}