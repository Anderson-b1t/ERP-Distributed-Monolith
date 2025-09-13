using Microsoft.Data.SqlClient;
using System.Data;

namespace Microservicio_Infraestructura.Data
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
                ?? throw new InvalidOperationException("La cadena de conexión 'DefaultConnection' no está configurada en appsettings.json");
        }

        public IDbConnection CreateConnection()
            => new SqlConnection(_connectionString);
    }
}


