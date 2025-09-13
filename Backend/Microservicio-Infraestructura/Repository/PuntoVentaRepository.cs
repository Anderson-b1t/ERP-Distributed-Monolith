using Dapper;
using Microservicio_Infraestructura.Data;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;

namespace Microservicio_Infraestructura.Repository
{
    public class PuntoVentaRepository : IPuntoVentaRepository
    {
        private readonly DapperContext _context;

        public PuntoVentaRepository(DapperContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<PuntoVentaDto>> GetAllAsync()
        {
            var sql = @"SELECT 
                            id_pv      AS IdPv, 
                            id_local   AS IdLocal, 
                            nombre     AS Nombre, 
                            estado     AS Estado
                        FROM PuntoVenta";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<PuntoVentaDto>(sql);
        }

        public async Task<PuntoVentaDto?> GetByIdAsync(int id)
        {
            var sql = @"SELECT 
                            id_pv      AS IdPv, 
                            id_local   AS IdLocal, 
                            nombre     AS Nombre, 
                            estado     AS Estado
                        FROM PuntoVenta
                        WHERE id_pv = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<PuntoVentaDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(PuntoVentaDto dto)
        {
            var sql = @"
                INSERT INTO PuntoVenta (id_local, nombre, estado)
                VALUES (@IdLocal, @Nombre, @Estado);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        public async Task<bool> UpdateAsync(PuntoVentaDto dto)
        {
            var sql = @"
                UPDATE PuntoVenta 
                SET id_local = @IdLocal,
                    nombre = @Nombre,
                    estado = @Estado
                WHERE id_pv = @IdPv";

            using var connection = _context.CreateConnection();
            var affected = await connection.ExecuteAsync(sql, dto);
            return affected > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = "DELETE FROM PuntoVenta WHERE id_pv = @Id";

            using var connection = _context.CreateConnection();
            var affected = await connection.ExecuteAsync(sql, new { Id = id });
            return affected > 0;
        }
    }
}
