using Dapper;

using MicroservicioAuth.Data;
using MicroservicioAuth.Dto;
using MicroservicioAuth.Repository.IRepository;
using MicroservicioAuth.Service;
using Microsoft.Data.SqlClient;
using System.Net.Http;

namespace MicroservicioAuth.Repository
{
    public class AuthRepository: IAuthRepository
    {
        private readonly DapperContext _context;
        private readonly IHttpClientFactory _httpClientFactory;


        public AuthRepository(DapperContext context, IHttpClientFactory httpClientFactory)
        {
            _context = context;
             _httpClientFactory = httpClientFactory;
        }

        private class UsuarioAlmacenDto
        {
            public int IdUsuario { get; set; }
            public int IdAlmacen { get; set; }
        }

        public async Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto)
        {
            var sql = @"SELECT id_usuario AS IdUsuario, nombre_usuario AS NombreUsuario, rol AS Rol, contrasena,
               id_empleado AS IdEmpleado, id_area AS IdArea
            FROM usuarios
            WHERE nombre_usuario = @NombreUsuario";

            using var connection = _context.CreateConnection();
            var usuario = await connection.QueryFirstOrDefaultAsync<dynamic>(sql, new { dto.NombreUsuario });

            if (usuario == null)
                return null;

            bool validPassword = BCrypt.Net.BCrypt.Verify(dto.Contrasena, usuario.contrasena);
            if (!validPassword)
                return null;

            int idEmpleado = (int)usuario.IdEmpleado;
            int? idArea = usuario.IdArea == null ? (int?)null : (int)usuario.IdArea;

            // 🚨 Generar token primero
            string token = TokenService.GenerateToken(
                usuario.IdUsuario,
                usuario.NombreUsuario,
                usuario.Rol,
                idEmpleado,
                idArea
            );

            // 🚨 Llamada al microservicio RH con el token en el header
            int? idAlmacen = null;
            try
            {
                var client = _httpClientFactory.CreateClient("RHService");

                // Enviar token JWT
                client.DefaultRequestHeaders.Authorization =
                    new System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", token);

                var response = await client.GetAsync($"api/usuarioalmacen/{usuario.IdUsuario}");
                if (response.IsSuccessStatusCode)
                {
                    var almacenData = await response.Content.ReadFromJsonAsync<UsuarioAlmacenDto>();
                    idAlmacen = almacenData?.IdAlmacen;
                }
            }
            catch
            {
                // manejar error o dejar idAlmacen null
            }

            return new LoguinResponseDto
            {
                IdUsuario = usuario.IdUsuario,
                NombreUsuario = usuario.NombreUsuario,
                Rol = usuario.Rol,
                IdEmpleado = idEmpleado,
                IdArea = idArea,
                IdAlmacen = idAlmacen,
                Token = token
            };
        }



    }
}