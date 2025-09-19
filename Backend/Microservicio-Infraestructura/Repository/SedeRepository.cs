using Dapper;
using Microservicio_Infraestructura.Data;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;

namespace Microservicio_Infraestructura.Repository
{
    public class SedeRepository : ISedeRepository
    {
        private readonly DapperContext _context;

        public SedeRepository(DapperContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public async Task<IEnumerable<SedeDto>> GetAllAsync()
        {
            var sql = @"
                SELECT 
                    id_sede         AS IdSede, 
                    nombre          AS Nombre, 
                    id_tipo_sede    AS IdTipoSede, 
                    direccion       AS Direccion, 
                    fecha_apertura  AS FechaApertura, 
                    fecha_inicio    AS FechaInicio, 
                    fecha_fin       AS FechaFin
                   
                FROM Sede";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<SedeDto>(sql);
        }

        public async Task<SedeDto?> GetByIdAsync(int id)
        {
            var sql = @"
                SELECT 
                    id_sede         AS IdSede, 
                    nombre          AS Nombre, 
                    id_tipo_sede    AS IdTipoSede, 
                    direccion       AS Direccion, 
                    fecha_apertura  AS FechaApertura, 
                    fecha_inicio    AS FechaInicio, 
                    fecha_fin       AS FechaFin
                   
                FROM Sede 
                WHERE id_sede = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<SedeDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(SedeDto dto)
        {
            var sql = @"
                INSERT INTO Sede (nombre, id_tipo_sede, direccion, fecha_apertura, fecha_inicio, fecha_fin)
                VALUES (@Nombre, @IdTipoSede, @Direccion, @FechaApertura, @FechaInicio, @FechaFin);
                SELECT CAST(SCOPE_IDENTITY() AS INT);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        public async Task<bool> UpdateAsync(SedeDto dto)
        {
            var sql = @"
                UPDATE Sede 
                SET nombre = @Nombre,
                    id_tipo_sede = @IdTipoSede,
                    direccion = @Direccion,
                    fecha_apertura = @FechaApertura,
                    fecha_inicio = @FechaInicio,
                    fecha_fin = @FechaFin
                   
                WHERE id_sede = @IdSede";

            using var connection = _context.CreateConnection();
            var affected = await connection.ExecuteAsync(sql, dto);
            return affected > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = "DELETE FROM Sede WHERE id_sede = @Id";

            using var connection = _context.CreateConnection();
            var affected = await connection.ExecuteAsync(sql, new { Id = id });
            return affected > 0;
        }

        public async Task<IEnumerable<SedeDto>> GetByTipoSedeAsync(int idTipo)
        {
            using var connection = _context.CreateConnection(); // tu conexión Dapper

            var sql = @"
        SELECT 
            id_sede AS IdSede,
            nombre AS Nombre,
            id_tipo_sede AS IdTipoSede,
            direccion AS Direccion,
            fecha_apertura AS FechaApertura,
            fecha_inicio AS FechaInicio,
            fecha_fin AS FechaFin
        FROM sede
        WHERE id_tipo_sede = @IdTipo
    ";

            var sedes = await connection.QueryAsync<SedeDto>(sql, new { IdTipo = idTipo });
            return sedes;
        }

        public async Task<IEnumerable<SedeDto>> GetSedesWithTipoAsync()
        {
            var sql = @"
        SELECT 
            s.id_sede        AS IdSede,
            s.nombre         AS Nombre,
            s.id_tipo_sede   AS IdTipoSede,
            s.direccion      AS Direccion,
            s.fecha_apertura AS FechaApertura,
            s.fecha_inicio   AS FechaInicio,
            s.fecha_fin      AS FechaFin,
            ts.nombre        AS TipoSedeNombre
        FROM Sede s
        INNER JOIN TipoSede ts ON s.id_tipo_sede = ts.id_tipo_sede;
    ";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<SedeDto>(sql);
        }

        public async Task<SedeDto?> GetByAlmacenIdAsync(int idAlmacen)
        {
            var sql = @"
        SELECT 
            s.id_sede        AS IdSede,
            s.nombre         AS Nombre,
            s.id_tipo_sede   AS IdTipoSede,
            s.direccion      AS Direccion,
            s.fecha_apertura AS FechaApertura,
            s.fecha_inicio   AS FechaInicio,
            s.fecha_fin      AS FechaFin,
            ts.nombre        AS TipoSedeNombre
        FROM Almacen a
        INNER JOIN Sede s ON a.id_sede = s.id_sede
        INNER JOIN TipoSede ts ON s.id_tipo_sede = ts.id_tipo_sede
        WHERE a.id_almacen = @IdAlmacen;
    ";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<SedeDto>(sql, new { IdAlmacen = idAlmacen });
        }



    }
}
