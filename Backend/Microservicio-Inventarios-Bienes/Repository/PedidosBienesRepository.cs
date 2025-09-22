using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using System.Data;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class PedidosBienesRepository : IPedidosBienesRepository
    {
        private readonly DapperContext _context;

        public PedidosBienesRepository(DapperContext context)
        {
            _context = context;
        }

        // Obtener todos los pedidos
        public async Task<IEnumerable<PedidosBienesDto>> GetPedidosBienesAsync()
        {
            var query = "SELECT * FROM PedidosBienes";

            using (var connection = _context.CreateConnection())
            {
                return await connection.QueryAsync<PedidosBienesDto>(query);
            }
        }

        // Obtener un pedido por Id
        public async Task<PedidosBienesDto?> GetPedidoBienAsync(int idPedido)
        {
            var query = "SELECT * FROM PedidosBienes WHERE IdPedido = @IdPedido";

            using (var connection = _context.CreateConnection())
            {
                return await connection.QueryFirstOrDefaultAsync<PedidosBienesDto>(query, new { IdPedido = idPedido });
            }
        }



        // Insertar un nuevo pedido
        public async Task<int> CrearPedidoBienAsync(PedidosBienesDto pedido)
        {
            var query = @"
                INSERT INTO PedidosBienes 
                    (IdBienes, IdAlmacenSolicitante, IdAlmacenCentral, IdUsuarioSolicitante, CantidadSolicitada, Observacion)
                VALUES 
                    (@IdBienes, @IdAlmacenSolicitante, @IdAlmacenCentral, @IdUsuarioSolicitante, @CantidadSolicitada, @Observacion);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using (var connection = _context.CreateConnection())
            {
                var id = await connection.QuerySingleAsync<int>(query, pedido);
                return id;
            }
        }

        // Actualizar estado, cantidad aprobada y usuario respuesta
        public async Task<bool> ActualizarPedidoBienAsync(PedidosBienesDto pedido)
        {
            var query = @"
                UPDATE PedidosBienes
                SET CantidadAprobada = @CantidadAprobada,
                    Estado = @Estado,
                    IdUsuarioRespuesta = @IdUsuarioRespuesta,
                    FechaRespuesta = GETDATE()
                WHERE IdPedido = @IdPedido";

            using (var connection = _context.CreateConnection())
            {
                var rows = await connection.ExecuteAsync(query, pedido);
                return rows > 0;
            }
        }

        // Eliminar un pedido
        public async Task<bool> EliminarPedidoBienAsync(int idPedido)
        {
            var query = "DELETE FROM PedidosBienes WHERE IdPedido = @IdPedido";

            using (var connection = _context.CreateConnection())
            {
                var rows = await connection.ExecuteAsync(query, new { IdPedido = idPedido });
                return rows > 0;
            }
        }

        // Obtener pedidos pendientes de un almacén
        public async Task<IEnumerable<PedidosBienesDto>> GetPedidosPendientesAsync(int idAlmacenCentral)
        {
            var query = @"
        SELECT 
            pb.*,
            a.nombre AS NombreAlmacenSolicitante,
            b.nombre AS NombreBien
        FROM PedidosBienes pb
        INNER JOIN Almacen a ON pb.IdAlmacenSolicitante = a.id_almacen
        INNER JOIN Bienes b ON pb.IdBienes = b.id_bienes";

            using (var connection = _context.CreateConnection())
            {
                return await connection.QueryAsync<PedidosBienesDto>(query);
            }
        }

        public async Task<bool> ActualizarLeidoAsync(int idPedido, bool leido)
        {
            var query = @"
        UPDATE PedidosBienes
        SET Leido = @Leido
        WHERE IdPedido = @IdPedido";

            using (var connection = _context.CreateConnection())
            {
                var rows = await connection.ExecuteAsync(query, new { IdPedido = idPedido, Leido = leido });
                return rows > 0;
            }
        }

        // Marcar varios pedidos como leídos
        public async Task<bool> MarcarTodosLeidosAsync(IEnumerable<int> ids)
        {
            var query = @"
        UPDATE PedidosBienes
        SET Leido = 1
        WHERE IdPedido IN @Ids";

            using (var connection = _context.CreateConnection())
            {
                var rows = await connection.ExecuteAsync(query, new { Ids = ids });
                return rows > 0;
            }
        }


        public async Task<IEnumerable<PedidosBienesDto>> GetPedidosConfirmadosAsync(int idAlmacenCentral)
        {
            var query = @"
        SELECT 
            pb.*,
            a.nombre AS NombreAlmacenSolicitante,
            ac.nombre AS NombreAlmacenConfirmante,
            b.nombre AS NombreBien
        FROM PedidosBienes pb
        INNER JOIN Almacen a ON pb.IdAlmacenSolicitante = a.id_almacen
        INNER JOIN Almacen ac ON pb.IdAlmacenCentral = ac.id_almacen
        INNER JOIN Bienes b ON pb.IdBienes = b.id_bienes
        WHERE pb.IdAlmacenCentral = @IdAlmacenCentral
          AND pb.Estado = 'Confirmado'";

            using (var connection = _context.CreateConnection())
            {
                return await connection.QueryAsync<PedidosBienesDto>(query, new { IdAlmacenCentral = idAlmacenCentral });
            }
        }



        public async Task<IEnumerable<PedidosBienesDto>> GetPedidosConfirmadosParaCampamentosAsync(int? idAlmacenSolicitante = null)
        {
            var query = @"
        SELECT 
            pb.*,
            a.nombre AS NombreAlmacenSolicitante,
            ac.nombre AS NombreAlmacenConfirmante,
            b.nombre AS NombreBien
        FROM PedidosBienes pb
        INNER JOIN Almacen a ON pb.IdAlmacenSolicitante = a.id_almacen
        INNER JOIN Almacen ac ON pb.IdAlmacenCentral = ac.id_almacen
        INNER JOIN Bienes b ON pb.IdBienes = b.id_bienes
        INNER JOIN Sede s ON a.id_sede = s.id_sede
        INNER JOIN TipoSede ts ON s.id_tipo_sede = ts.id_tipo_sede
        WHERE pb.Estado = 'Confirmado'
          AND ts.nombre = 'Campamentos'
    ";

            // Solo agregamos el filtro si se pasa un id específico
            if (idAlmacenSolicitante.HasValue)
                query += " AND pb.IdAlmacenSolicitante = @IdAlmacenSolicitante";

            using (var connection = _context.CreateConnection())
            {
                return await connection.QueryAsync<PedidosBienesDto>(
                    query,
                    new { IdAlmacenSolicitante = idAlmacenSolicitante }
                );
            }
        }





    }
}
