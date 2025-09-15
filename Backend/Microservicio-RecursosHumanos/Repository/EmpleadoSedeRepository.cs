using Dapper;
using Microservicio_RecursosHumanos.Data;
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_RecursosHumanos.Repository
{
    public class EmpleadoSedeRepository : IEmpleadoSedeRepository
    {
        private readonly DapperContext _context;

        public EmpleadoSedeRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<EmpleadoSedeDto>> GetAllAsync()
        {
            var query = @"
                SELECT 
                    id_empleado AS IdEmpleado,
                    id_sede AS IdSede,
                    fecha_asignacion AS FechaAsignacion,
                    estado AS Estado
                FROM EmpleadoSede";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<EmpleadoSedeDto>(query);
        }

        public async Task<EmpleadoSedeDto?> GetByIdAsync(int idEmpleado, int idSede)
        {
            var query = @"
                SELECT 
                    id_empleado AS IdEmpleado,
                    id_sede AS IdSede,
                    fecha_asignacion AS FechaAsignacion,
                    estado AS Estado
                FROM EmpleadoSede
                WHERE id_empleado = @IdEmpleado AND id_sede = @IdSede";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<EmpleadoSedeDto>(query, new { IdEmpleado = idEmpleado, IdSede = idSede });
        }

        public async Task<int> CreateAsync(CreateEmpleadoSedeDto dto)
        {
            var query = @"
                INSERT INTO EmpleadoSede (id_empleado, id_sede, fecha_asignacion, estado)
                VALUES (@IdEmpleado, @IdSede, COALESCE(@FechaAsignacion, GETDATE()), @Estado);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteAsync(query, dto);
        }

        public async Task<bool> UpdateAsync(int idEmpleado, int idSede, UpdateEmpleadoSedeDto dto)
        {
            var query = @"
                UPDATE EmpleadoSede
                SET fecha_asignacion = @FechaAsignacion,
                    estado = @Estado
                WHERE id_empleado = @IdEmpleado AND id_sede = @IdSede";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new
            {
                dto.FechaAsignacion,
                dto.Estado,
                IdEmpleado = idEmpleado,
                IdSede = idSede
            });
            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int idEmpleado, int idSede)
        {
            var query = "DELETE FROM EmpleadoSede WHERE id_empleado = @IdEmpleado AND id_sede = @IdSede";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { IdEmpleado = idEmpleado, IdSede = idSede });
            return affectedRows > 0;
        }
    }
}
