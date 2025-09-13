using Dapper;
using Microservicio_Infraestructura.Data;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.Dto;

namespace Microservicio_Infraestructura.Repository
{
    public class AreaRepository : IAreaRepository
    {
        private readonly DapperContext _context;

        public AreaRepository(DapperContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<AreaDto>> GetAllAsync()
        {
            var sql = @"SELECT 
                            id_area      AS Id_Area, 
                            nombre       AS Nombre, 
                            descripcion  AS Descripcion 
                        FROM Area";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<AreaDto>(sql);
        }

        public async Task<AreaDto?> GetByIdAsync(int id)
        {
            var sql = @"SELECT 
                            id_area      AS Id_Area, 
                            nombre       AS Nombre, 
                            descripcion  AS Descripcion 
                        FROM Area 
                        WHERE id_area = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<AreaDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(AreaDto area)
        {
            var sql = @"
                INSERT INTO Area (nombre, descripcion)
                VALUES (@Nombre, @Descripcion);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, area);
        }

        public async Task<bool> UpdateAsync(AreaDto area)
        {
            var sql = @"
                UPDATE Area 
                SET nombre = @Nombre, 
                    descripcion = @Descripcion
                WHERE id_area = @Id_Area";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, area);
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = "DELETE FROM Area WHERE id_area = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new { Id = id });
            return rows > 0;
        }
    }
}
