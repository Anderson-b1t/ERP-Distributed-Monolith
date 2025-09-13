using Dapper;
using Microservicio_Infraestructura.Data;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.Dto;

namespace Microservicio_Infraestructura.Repository
{
    public class LocalRepository : ILocalRepository
    {
        private readonly DapperContext _context;

        public LocalRepository(DapperContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<LocalDto>> GetAllAsync()
        {
            var sql = @"SELECT 
                            id_local    AS IdLocal, 
                            id_sede     AS IdSede, 
                            nombre      AS Nombre, 
                            direccion   AS Direccion, 
                            estado      AS Estado 
                        FROM Local";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<LocalDto>(sql);
        }

        public async Task<LocalDto?> GetByIdAsync(int id)
        {
            var sql = @"SELECT 
                            id_local    AS IdLocal, 
                            id_sede     AS IdSede, 
                            nombre      AS Nombre, 
                            direccion   AS Direccion, 
                            estado      AS Estado 
                        FROM Local 
                        WHERE id_local = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<LocalDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(LocalDto dto)
        {
            var sql = @"
                INSERT INTO Local (id_sede, nombre, direccion, estado)
                VALUES (@IdSede, @Nombre, @Direccion, @Estado);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        public async Task<bool> UpdateAsync(LocalDto dto)
        {
            var sql = @"
                UPDATE Local 
                SET id_sede = @IdSede,
                    nombre = @Nombre,
                    direccion = @Direccion,
                    estado = @Estado
                WHERE id_local = @IdLocal";

            using var connection = _context.CreateConnection();
            var affected = await connection.ExecuteAsync(sql, dto);
            return affected > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = "DELETE FROM Local WHERE id_local = @Id";

            using var connection = _context.CreateConnection();
            var affected = await connection.ExecuteAsync(sql, new { Id = id });
            return affected > 0;
        }
    }
}
