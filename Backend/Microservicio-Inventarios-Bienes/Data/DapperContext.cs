using System.Data;
using Microsoft.Data.SqlClient;

namespace Microservicio_Inventarios_Bienes.Data
{
    public class DapperContext
    {
        private readonly IConfiguration _configuration;
        private readonly string _connectionString;

        public DapperContext(IConfiguration configuration)
        {
            _configuration = configuration
                ?? throw new ArgumentNullException(nameof(configuration));

            _connectionString = _configuration.GetConnectionString("cadenaSQL")
                ?? throw new InvalidOperationException("La cadena de conexión 'cadenaSQL' no está configurada en appsettings.json");
        }

        // Versión normal (sin usuario)
        public IDbConnection CreateConnection()
            => new SqlConnection(_connectionString);

        // Versión con usuario logueado
        public IDbConnection CreateConnection(string usuarioLogueado)
        {
            var connection = new SqlConnection(_connectionString);
            connection.Open();

            using (var cmd = new SqlCommand("EXEC sp_set_session_context @key, @value", connection))
            {
                cmd.Parameters.AddWithValue("@key", "Usuario");
                cmd.Parameters.AddWithValue("@value", usuarioLogueado);
                cmd.ExecuteNonQuery();
            }

            return connection;
        }
    }
}
