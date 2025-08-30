using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;


namespace Microservicio_RecursosHumanos.Repository.Repository
{
    public class ContratoRepository : IContratoRepository
    {
        private readonly DapperContext _context;

        public ContratoRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ContratoDto>> GetAllAsync()
        {
            var sql = @"SELECT id_contrato AS IdContrato,
                               id_empleado AS IdEmpleado,
                               tipo AS Tipo,
                               fecha_inicio AS FechaInicio,
                               fecha_fin AS FechaFin,
                               sueldo AS Sueldo
                        FROM contrato";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<ContratoDto>(sql);
        }

        public async Task<ContratoDto?> GetByIdAsync(int id)
        {
            var sql = @"SELECT id_contrato AS IdContrato,
                               id_empleado AS IdEmpleado,
                               tipo AS Tipo,
                               fecha_inicio AS FechaInicio,
                               fecha_fin AS FechaFin,
                               sueldo AS Sueldo
                        FROM contrato
                        WHERE id_contrato = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<ContratoDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateContratoDto dto)
        {
            var sql = @"
                INSERT INTO contrato (id_empleado, tipo, fecha_inicio, fecha_fin, sueldo)
                VALUES (@IdEmpleado, @Tipo, @FechaInicio, @FechaFin, @Sueldo);
                SELECT CAST(SCOPE_IDENTITY() as int)";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateContratoDto dto)
        {
            var sql = @"
                UPDATE contrato
                SET id_empleado = @IdEmpleado,
                    tipo = @Tipo,
                    fecha_inicio = @FechaInicio,
                    fecha_fin = @FechaFin,
                    sueldo = @Sueldo
                WHERE id_contrato = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new
            {
                dto.IdEmpleado,
                dto.Tipo,
                dto.FechaInicio,
                dto.FechaFin,
                dto.Sueldo,
                Id = id
            });

            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = @"DELETE FROM contrato WHERE id_contrato = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new { Id = id });
            return rows > 0;
        }
    }
}
