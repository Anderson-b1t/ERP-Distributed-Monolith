using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;


namespace Microservicio_Inventarios_Bienes.Repository
{
    public class EmpleadoAreaRepository : IEmpleadoAreaRepository
    {
        private readonly DapperContext _context;

        public EmpleadoAreaRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<EmpleadoAreaDto>> GetAllAsync()
        {
            var query = @"
                SELECT 
                    id_empleado_area AS Id_Empleado_Area,
                    id_empleado AS Id_Empleado,
                    id_area AS Id_Area,
                    fecha_asignacion AS Fecha_Asignacion,
                    estado AS Estado
                FROM EmpleadoArea";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<EmpleadoAreaDto>(query);
        }

        public async Task<EmpleadoAreaDto?> GetByIdAsync(int id)
        {
            var query = @"
                SELECT 
                    id_empleado_area AS Id_Empleado_Area,
                    id_empleado AS Id_Empleado,
                    id_area AS Id_Area,
                    fecha_asignacion AS Fecha_Asignacion,
                    estado AS Estado
                FROM EmpleadoArea
                WHERE id_empleado_area = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<EmpleadoAreaDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateEmpleadoAreaDto dto)
        {
            var query = @"
                INSERT INTO EmpleadoArea (id_empleado, id_area, fecha_asignacion, estado)
                VALUES (@Id_Empleado, @Id_Area, COALESCE(@Fecha_Asignacion, GETDATE()), @Estado);
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateEmpleadoAreaDto dto)
        {
            var query = @"
                UPDATE EmpleadoArea
                SET id_empleado = @Id_Empleado,
                    id_area = @Id_Area,
                    fecha_asignacion = @Fecha_Asignacion,
                    estado = @Estado
                WHERE id_empleado_area = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new
            {
                dto.Id_Empleado,
                dto.Id_Area,
                dto.Fecha_Asignacion,
                dto.Estado,
                Id = id
            });
            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM EmpleadoArea WHERE id_empleado_area = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { Id = id });
            return affectedRows > 0;
        }
    }
}
