using Dapper;

using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Services;
using BCrypt.Net;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Data;



namespace Microservicio_RecursosHumanos.Repository
{
    public class UsuariosRepository : IUsuariosRepository
    {
        private readonly DapperContext _context;

        public UsuariosRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<UsuariosDto>> GetAllAsync()
        {
            var query = "SELECT * FROM usuarios";

            using var connection = _context.CreateConnection();
            var usuarios = await connection.QueryAsync<UsuariosDto>(query);
            return usuarios;
        }

        public async Task<UsuariosDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM usuarios WHERE id_usuario = @Id";

            using var connection = _context.CreateConnection();
            var usuario = await connection.QuerySingleOrDefaultAsync<UsuariosDto>(query, new { Id = id });
            return usuario;
        }


        public async Task<int> CreateAsync(CreateUsuarioDto dto)
        {
            // Hashear la contraseña antes de guardarla
            string hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Contrasena);

            var query = @"
        INSERT INTO usuarios (id_empleado, nombre_usuario, contrasena, rol, id_area, fecha_creacion, estado)
        VALUES (@Id_Empleado, @Nombre_Usuario, @Contrasena, @Rol, @Id_Area, @Fecha_Creacion, @Estado);
        SELECT CAST(SCOPE_IDENTITY() as int);";

            using var connection = _context.CreateConnection();

            // Crear un objeto temporal para pasar los parámetros, reemplazando la contraseña por el hash
            var parameters = new
            {
                dto.Id_Empleado,
                dto.Nombre_Usuario,
                Contrasena = hashedPassword,//<--aca llamamos
                dto.Rol,
                dto.Id_Area,
                dto.Fecha_Creacion,
                dto.Estado
            };

            var newId = await connection.ExecuteScalarAsync<int>(query, parameters);
            return newId;
        }

        public async Task<bool> UpdateAsync(int id, UpdateUsuarioDto dto)
        {
            // Si la contraseña no viene vacía o nula, la hasheamos antes de guardar
            string? hashedPassword = null;
            if (!string.IsNullOrWhiteSpace(dto.Contrasena))
            {
                hashedPassword = BCrypt.Net.BCrypt.HashPassword(dto.Contrasena);
            }

            var query = @"
        UPDATE usuarios SET
            id_empleado = @Id_Empleado,
            nombre_usuario = @Nombre_Usuario,
            contrasena = ISNULL(@Contrasena, contrasena), -- si no se manda contraseña, mantiene la actual
            rol = @Rol,
            id_area = @Id_Area,
            fecha_creacion = @Fecha_Creacion,
            estado = @Estado
        WHERE id_usuario = @Id";

            using var connection = _context.CreateConnection();

            var rowsAffected = await connection.ExecuteAsync(query, new
            {
                dto.Id_Empleado,
                dto.Nombre_Usuario,
                Contrasena = hashedPassword, // si dto.Contrasena es nulo, aquí va null
                dto.Rol,
                dto.Id_Area,
                dto.Fecha_Creacion,
                dto.Estado,
                Id = id
            });

            return rowsAffected > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM usuarios WHERE id_usuario = @Id";

            using var connection = _context.CreateConnection();
            var rowsAffected = await connection.ExecuteAsync(query, new { Id = id });
            return rowsAffected > 0;
        }


        public async Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto)
        {
            var sql = @"SELECT id_usuario AS IdUsuario, nombre_usuario AS NombreUsuario, rol AS Rol, contrasena
                        FROM usuarios
                        WHERE nombre_usuario = @NombreUsuario";

            using var connection = _context.CreateConnection();
            var usuario = await connection.QueryFirstOrDefaultAsync<dynamic>(sql, new { dto.NombreUsuario });

            if (usuario == null)
                return null;

            // Validar contraseña (asumiendo hash con BCrypt)
            bool validPassword = BCrypt.Net.BCrypt.Verify(dto.Contrasena, usuario.contrasena);
            if (!validPassword)
                return null;

            // 🚨 Generar JWT
            string token = TokenService.GenerateToken(usuario.IdUsuario, usuario.NombreUsuario, usuario.Rol);

            return new LoguinResponseDto
            {
                IdUsuario = usuario.IdUsuario,
                NombreUsuario = usuario.NombreUsuario,
                Rol = usuario.Rol,
                Token = token
            };
        }
    }
}