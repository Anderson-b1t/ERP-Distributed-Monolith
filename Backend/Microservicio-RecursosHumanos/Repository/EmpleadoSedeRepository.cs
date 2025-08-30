using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository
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
                    id_empleado AS Id_Empleado,
                    id_sede AS Id_Sede,
                    fecha_asignacion AS Fecha_Asignacion,
                    estado AS Estado
                FROM EmpleadoSede";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<EmpleadoSedeDto>(query);
        }

        public async Task<EmpleadoSedeDto?> GetByIdAsync(int idEmpleado)
        {
            var query = @"
                SELECT 
                    id_empleado AS Id_Empleado,
                    id_sede AS Id_Sede,
                    fecha_asignacion AS Fecha_Asignacion,
                    estado AS Estado
                FROM EmpleadoSede
                WHERE id_empleado = @IdEmpleado";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<EmpleadoSedeDto>(query, new { IdEmpleado = idEmpleado });
        }

        public async Task<int> CreateAsync(CreateEmpleadoSedeDto dto)
        {
            var query = @"
                INSERT INTO EmpleadoSede (id_empleado, id_sede, fecha_asignacion, estado)
                VALUES (@Id_Empleado, @Id_Sede, COALESCE(@Fecha_Asignacion, GETDATE()), @Estado);
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int idEmpleado, UpdateEmpleadoSedeDto dto)
        {
            var query = @"
                UPDATE EmpleadoSede
                SET id_sede = @Id_Sede,
                    fecha_asignacion = @Fecha_Asignacion,
                    estado = @Estado
                WHERE id_empleado = @IdEmpleado";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new
            {
                dto.Id_Sede,
                dto.Fecha_Asignacion,
                dto.Estado,
                IdEmpleado = idEmpleado
            });
            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int idEmpleado)
        {
            var query = "DELETE FROM EmpleadoSede WHERE id_empleado = @IdEmpleado";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { IdEmpleado = idEmpleado });
            return affectedRows > 0;
        }
    }
}

