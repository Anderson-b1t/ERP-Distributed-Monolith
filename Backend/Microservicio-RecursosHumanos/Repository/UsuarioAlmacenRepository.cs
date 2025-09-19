using Dapper;
using Microservicio_RecursosHumanos.Data;
using Microservicio_RecursosHumanos.Repository.IRepository;

namespace Microservicio_RecursosHumanos.Repository
{
    public class UsuarioAlmacenRepository: IUsuarioAlmacenRepository
    {

        private readonly DapperContext _context;

        public UsuarioAlmacenRepository(DapperContext context)
        {
            _context = context;
        }

        //  Crear asignación usuario-almacén
        public async Task<int> CrearAsync(int idUsuario, int idAlmacen)
        {
            using var connection = _context.CreateConnection();
            var query = @"
                INSERT INTO UsuarioAlmacen (id_usuario, id_almacen)
                VALUES (@IdUsuario, @IdAlmacen);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            var parameters = new
            {
                IdUsuario = idUsuario,
                IdAlmacen = idAlmacen,
              
            };

            return await connection.QuerySingleAsync<int>(query, parameters);
        }

        //  Obtener almacén asignado a un usuario
        public async Task<int?> ObtenerAlmacenPorUsuarioAsync(int idUsuario)
        {
            using var connection = _context.CreateConnection();
            var query = "SELECT id_almacen FROM UsuarioAlmacen WHERE id_usuario = @IdUsuario";
            return await connection.QueryFirstOrDefaultAsync<int?>(query, new { IdUsuario = idUsuario });
        }

        //  Actualizar almacén de un usuario
        public async Task<bool> ActualizarAlmacenAsync(int idUsuario, int idAlmacen)
        {
            using var connection = _context.CreateConnection();
            var query = @"
                UPDATE UsuarioAlmacen
                SET id_almacen = @IdAlmacen
                WHERE id_usuario = @IdUsuario";

            var result = await connection.ExecuteAsync(query, new
            {
                IdUsuario = idUsuario,
                IdAlmacen = idAlmacen,
               
            });

            return result > 0;
        }

    }
}
