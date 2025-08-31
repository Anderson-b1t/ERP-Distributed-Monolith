using MicroservicioAuth.Dto;
using MicroservicioAuth.Repository.IRepository;
using Microsoft.Data.SqlClient;
using Dapper;


namespace MicroservicioAuth.Repository
{
    public class LoginLogsRepository: ILoginLogsRepository
    {
        private readonly string _connectionString;

        public LoginLogsRepository(IConfiguration config)
        {
            _connectionString = config.GetConnectionString("DefaultConnection")!;
        }

        public async Task<IEnumerable<LoginLogDto>> GetLoginLogsByUsuarioAsync(int idUsuario)
        {
            using var conn = new SqlConnection(_connectionString);
            return await conn.QueryAsync<LoginLogDto>(
                "SELECT id_usuario AS IdUsuario, fecha_login AS FechaLogin, exito AS Exito, ip AS Ip FROM login_logs WHERE id_usuario = @IdUsuario",
                new { IdUsuario = idUsuario }
            );
        }

        public async Task AddLoginLogAsync(LoginLogDto log)
        {
            using var conn = new SqlConnection(_connectionString);
            await conn.ExecuteAsync(
                "INSERT INTO login_logs (id_usuario, fecha_login, exito, ip) VALUES (@IdUsuario, @FechaLogin, @Exito, @Ip)",
                log
            );
        }
    }
}