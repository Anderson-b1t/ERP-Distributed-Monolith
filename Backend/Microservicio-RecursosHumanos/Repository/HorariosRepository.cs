using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;


namespace Microservicio_RecursosHumanos.Repository.Repository
{
    public class HorarioRepository : IHorariosRepository
    {
        private readonly DapperContext _context;

        public HorarioRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<HorarioDto>> GetAllAsync()
        {
            var sql = @"SELECT id_horario AS IdHorario,
                               id_empleado AS IdEmpleado,
                               hora_entrada AS HoraEntrada,
                               hora_salida AS HoraSalida
                        FROM horario";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<HorarioDto>(sql);
        }

        public async Task<HorarioDto?> GetByIdAsync(int id)
        {
            var sql = @"SELECT id_horario AS IdHorario,
                               id_empleado AS IdEmpleado,
                               hora_entrada AS HoraEntrada,
                               hora_salida AS HoraSalida
                        FROM horario
                        WHERE id_horario = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<HorarioDto>(sql, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateHorarioDto dto)
        {
            var sql = @"
                INSERT INTO horario (id_empleado, hora_entrada, hora_salida)
                VALUES (@IdEmpleado, @HoraEntrada, @HoraSalida);
                SELECT CAST(SCOPE_IDENTITY() as int)";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateHorarioDto dto)
        {
            var sql = @"
                UPDATE horario
                SET id_empleado = @IdEmpleado,
                    hora_entrada = @HoraEntrada,
                    hora_salida = @HoraSalida
                WHERE id_horario = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new
            {
                dto.IdEmpleado,
                dto.HoraEntrada,
                dto.HoraSalida,
                Id = id
            });

            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var sql = @"DELETE FROM horario WHERE id_horario = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new { Id = id });
            return rows > 0;
        }
    }
}
