using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class AsistenciasRepository : IAsistenciasRepository
    {
        private readonly DapperContext _context;

        public AsistenciasRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<int> CreateAsync(CreateAsistenciaDto dto)
        {
            var query = @"
                INSERT INTO asistencia (id_empleado, fecha_hora)
                VALUES (@Id_Empleado, COALESCE(@Fecha_Hora, GETDATE()));
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, new { dto.Id_Empleado, dto.Fecha_Hora });
        }

        public async Task<IEnumerable<AsistenciasDto>> GetAllAsync()
        {
            var query = "SELECT id_asistencia AS Id_Asistencia, id_empleado AS Id_Empleado, fecha_hora AS Fecha_Hora FROM asistencia";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<AsistenciasDto>(query);
        }

        public async Task<AsistenciasDto?> GetByIdAsync(int id)
        {
            var query = "SELECT id_asistencia AS Id_Asistencia, id_empleado AS Id_Empleado, fecha_hora AS Fecha_Hora FROM asistencia WHERE id_asistencia = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<AsistenciasDto>(query, new { Id = id });
        }
        public async Task<bool> UpdateAsync(int id, UpdateAsistenciaDto dto)
        {
            var query = @"
        UPDATE asistencia
        SET id_empleado = @Id_Empleado,
            fecha_hora = COALESCE(@Fecha_Hora, fecha_hora)
        WHERE id_asistencia = @Id_Asistencia
    ";

            using var connection = _context.CreateConnection();
            var filasAfectadas = await connection.ExecuteAsync(query, dto);
            return filasAfectadas > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM asistencia WHERE id_asistencia = @Id";

            using var connection = _context.CreateConnection();
            var filasAfectadas = await connection.ExecuteAsync(query, new { Id = id });
            return filasAfectadas > 0;
        }

    }
}
