using Dapper;
using Microservicio_Infraestructura.Data;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;

namespace Microservicio_Infraestructura.Repository
{
    public class TipoSedeRepository : ITipoSedeRepository
    {
        private readonly DapperContext _context;

        public TipoSedeRepository(DapperContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<TipoSedeDto>> GetAllAsync()
        {
            var sql = @"SELECT 
                            id_tipo_sede AS IdTipoSede, 
                            nombre       AS Nombre 
                        FROM TipoSede";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<TipoSedeDto>(sql);
        }

        public async Task<TipoSedeDto?> GetByIdAsync(int id)
        {
            var sql = @"SELECT 
                            id_tipo_sede AS IdTipoSede, 
                            nombre       AS Nombre 
                        FROM TipoSede 
                        WHERE id_tipo_sede = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<TipoSedeDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(TipoSedeDto dto)
        {
            var sql = @"
                INSERT INTO TipoSede (nombre) 
                VALUES (@Nombre); 
                SELECT CAST(SCOPE_IDENTITY() AS INT);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        public async Task<bool> UpdateAsync(TipoSedeDto dto)
        {
            var sql = @"
                UPDATE TipoSede 
                SET nombre = @Nombre 
                WHERE id_tipo_sede = @IdTipoSede";

            using var connection = _context.CreateConnection();
            var affected = await connection.ExecuteAsync(sql, dto);
            return affected > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = "DELETE FROM TipoSede WHERE id_tipo_sede = @Id";

            using var connection = _context.CreateConnection();
            var affected = await connection.ExecuteAsync(sql, new { Id = id });
            return affected > 0;
        }
    }
}
