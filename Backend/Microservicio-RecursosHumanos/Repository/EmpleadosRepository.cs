using Dapper;
using Microservicio_RecursosHumanos.Data;
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_RecursosHumanos.Repository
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
                    fecha_nacimiento AS Fecha_Nacimiento,
                    foto_url AS FotoUrl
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
                    fecha_nacimiento AS Fecha_Nacimiento,
                    foto_url AS FotoUrl
                FROM empleados
                WHERE id_empleado = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<EmpleadosDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateEmpleadoDto dto)
        {
            var query = @"
                INSERT INTO empleados (dni, nombres, apellidos, telefono, direccion, correo, fecha_nacimiento, foto_url)
                VALUES (@Dni, @Nombres, @Apellidos, @Telefono, @Direccion, @Correo, @Fecha_Nacimiento, @FotoUrl);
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
                    fecha_nacimiento = @Fecha_Nacimiento,
                    foto_url = @FotoUrl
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
                dto.FotoUrl,
                Id = id
            });
            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            using var connection = _context.CreateConnection();

            // 1 Verificar si existe un usuario asociado al empleado
            var usuario = await connection.QueryFirstOrDefaultAsync(
                "SELECT id_usuario, rol FROM usuarios WHERE id_empleado = @IdEmpleado",
                new { IdEmpleado = id }
            );

            if (usuario != null)
            {
                //  Verificar rol
                if (usuario.rol != "Administrador")
                {
                    // No tiene permiso
                    throw new UnauthorizedAccessException(
                        "No tienes permiso para eliminar a un empleado que es usuario del sistema."
                    );
                }
            }

            // Si no hay usuario o es Administrador, eliminar el empleado
            var query = "DELETE FROM empleados WHERE id_empleado = @IdEmpleado";
            var affectedRows = await connection.ExecuteAsync(query, new { IdEmpleado = id });

            return affectedRows > 0;
        }


        public async Task<bool> UpdateFotoAsync(int id, string fotoUrl)
        {
            var query = "UPDATE empleados SET foto_url = @FotoUrl WHERE id_empleado = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { FotoUrl = fotoUrl, Id = id });
            return affectedRows > 0;
        }



    }
}
