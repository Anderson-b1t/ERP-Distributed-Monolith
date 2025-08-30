using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using System.Data;

namespace Microservicio_RecursosHumanos.Repository.Repository
{
    public class PermisosRepository : IPermisosRepository
    {
        private readonly DapperContext _context;

        public PermisosRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<PermisosDto>> GetAllAsync()
        {
            var sql = @"SELECT id_permiso AS IdPermiso, 
                               id_empleado AS IdEmpleado, 
                               tipo AS Tipo, 
                               fecha_inicio AS FechaInicio, 
                               fecha_fin AS FechaFin, 
                               estado AS Estado
                        FROM permiso";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<PermisosDto>(sql);
        }

        public async Task<PermisosDto?> GetByIdAsync(int id)
        {
            var sql = @"SELECT id_permiso AS IdPermiso, 
                               id_empleado AS IdEmpleado, 
                               tipo AS Tipo, 
                               fecha_inicio AS FechaInicio, 
                               fecha_fin AS FechaFin, 
                               estado AS Estado
                        FROM permiso 
                        WHERE id_permiso = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<PermisosDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(CreatePermisoDto dto)
        {
            var sql = @"
                INSERT INTO permiso (id_empleado, tipo, fecha_inicio, fecha_fin)
                VALUES (@IdEmpleado, @Tipo, @FechaInicio, @FechaFin);
                SELECT CAST(SCOPE_IDENTITY() as int)";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdatePermisoDto dto)
        {
            var sql = @"
                UPDATE permiso
                SET id_empleado = @IdEmpleado,
                    tipo = @Tipo,
                    fecha_inicio = @FechaInicio,
                    fecha_fin = @FechaFin,
                    estado = @Estado
                WHERE id_permiso = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new
            {
                dto.IdEmpleado,
                dto.Tipo,
                dto.FechaInicio,
                dto.FechaFin,
                dto.Estado,
                Id = id
            });
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = @"DELETE FROM permiso WHERE id_permiso = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new { Id = id });
            return rows > 0;
        }
    }
}
