using Dapper;
using Microservicio_Infraestructura.Data;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;

namespace Microservicio_Infraestructura.Repository
{
    public class AlmacenRepository : IAlmacenRepository
    {
        private readonly DapperContext _context;

        public AlmacenRepository(DapperContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<AlmacenDto>> GetAllAsync()
        {
            var sql = @"SELECT 
                            id_almacen   AS Id_Almacen, 
                            id_sede      AS Id_Sede, 
                            nombre       AS Nombre, 
                            ubicacion    AS Ubicacion, 
                            estado       AS Estado 
                        FROM Almacen";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<AlmacenDto>(sql);
        }

        public async Task<AlmacenDto?> GetByIdAsync(int id)
        {
            var sql = @"SELECT 
                            id_almacen   AS Id_Almacen, 
                            id_sede      AS Id_Sede, 
                            nombre       AS Nombre, 
                            ubicacion    AS Ubicacion, 
                            estado       AS Estado 
                        FROM Almacen 
                        WHERE id_almacen = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<AlmacenDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(AlmacenDto almacen)
        {
            var sql = @"
                INSERT INTO Almacen (id_sede, nombre, ubicacion, estado) 
                VALUES (@Id_Sede, @Nombre, @Ubicacion, @Estado);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, almacen);
        }

        public async Task<bool> UpdateAsync(AlmacenDto almacen)
        {
            var sql = @"
                UPDATE Almacen 
                SET id_sede = @Id_Sede, 
                    nombre = @Nombre, 
                    ubicacion = @Ubicacion, 
                    estado = @Estado
                WHERE id_almacen = @Id_Almacen";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, almacen);
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = "DELETE FROM Almacen WHERE id_almacen = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new { Id = id });
            return rows > 0;
        }

        public async Task<IEnumerable<AlmacenDto>> GetAlmacenesCampamentosAsync()
        {
            using var connection = _context.CreateConnection();

            var query = @"
            SELECT a.id_almacen, a.id_sede, a.nombre, a.ubicacion, a.estado
            FROM Almacen a
            INNER JOIN Sede s ON a.id_sede = s.id_sede
            WHERE s.id_tipo_sede = 2"; // Solo campamentos

            var result = await connection.QueryAsync<AlmacenDto>(query);
            return result;
        }
    }
}
