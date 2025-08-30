using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class EmpleadosRepository : IEmpleadosRepository
    {
        private readonly DapperContext _context;

        public EmpleadosRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<EmpleadosDto>> GetAllAsync()
        {
            var query = @"
                SELECT 
                    id_empleado AS Id_Empleado,
                    dni AS Dni,
                    nombres AS Nombres,
                    apellidos AS Apellidos,
                    telefono AS Telefono,
                    direccion AS Direccion,
                    correo AS Correo,
                    fecha_nacimiento AS Fecha_Nacimiento
                FROM empleados";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<EmpleadosDto>(query);
        }

        public async Task<EmpleadosDto?> GetByIdAsync(int id)
        {
            var query = @"
                SELECT 
                    id_empleado AS Id_Empleado,
                    dni AS Dni,
                    nombres AS Nombres,
                    apellidos AS Apellidos,
                    telefono AS Telefono,
                    direccion AS Direccion,
                    correo AS Correo,
                    fecha_nacimiento AS Fecha_Nacimiento
                FROM empleados
                WHERE id_empleado = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<EmpleadosDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateEmpleadoDto dto)
        {
            var query = @"
                INSERT INTO empleados (dni, nombres, apellidos, telefono, direccion, correo, fecha_nacimiento)
                VALUES (@Dni, @Nombres, @Apellidos, @Telefono, @Direccion, @Correo, @Fecha_Nacimiento);
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateEmpleadoDto dto)
        {
            var query = @"
                UPDATE empleados
                SET 
                    dni = @Dni,
                    nombres = @Nombres,
                    apellidos = @Apellidos,
                    telefono = @Telefono,
                    direccion = @Direccion,
                    correo = @Correo,
                    fecha_nacimiento = @Fecha_Nacimiento
                WHERE id_empleado = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new
            {
                dto.Dni,
                dto.Nombres,
                dto.Apellidos,
                dto.Telefono,
                dto.Direccion,
                dto.Correo,
                dto.Fecha_Nacimiento,
                Id = id
            });
            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM empleados WHERE id_empleado = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { Id = id });
            return affectedRows > 0;
        }
    }
}
