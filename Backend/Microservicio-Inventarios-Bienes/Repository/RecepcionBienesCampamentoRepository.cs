using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class RecepcionBienesCampamentoRepository : IRecepcionBienesCampamentoRepository
    {
        private readonly DapperContext _context;

        public RecepcionBienesCampamentoRepository(DapperContext context)
        {
            _context = context;
        }

        // 1. Obtener recepciones pendientes por almacén
        public async Task<IEnumerable<RecepcionBienesCampamentoDto>> GetPendientesPorAlmacenAsync(int idAlmacen)
        {
            var sql = @"
            SELECT rb.*, b.nombre AS NombreBien, a.nombre AS NombreAlmacen
            FROM RecepcionBienesCampamento rb
            INNER JOIN BienesSedeAlmacen bsa ON rb.IdBsa = bsa.id_bsa
            INNER JOIN bienes b ON bsa.id_bienes = b.id_bienes
            INNER JOIN Almacen a ON bsa.id_almacen = a.id_almacen
            WHERE bsa.id_almacen = @IdAlmacen AND rb.Estado = 'Pendiente'";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<RecepcionBienesCampamentoDto>(sql, new { IdAlmacen = idAlmacen });
        }

        // 2. Confirmar la recepción
        public async Task<bool> ConfirmarRecepcionAsync(ConfirmarRecepcionDto dto, string usuario)
        {
            var sql = @"
    BEGIN TRANSACTION;

 
    UPDATE RecepcionBienesCampamento
    SET CantidadRecibida = @CantidadRecibida,
        Observacion = @Observacion,
        FechaConfirmacion = GETDATE(),
        Estado = 'Confirmado'
    WHERE IdRecepcion = @IdRecepcion AND Estado = 'Pendiente';

   
    UPDATE BienesSedeAlmacen
    SET Estado = 'Confirmado'
    WHERE id_bsa = (SELECT IdBsa FROM RecepcionBienesCampamento WHERE IdRecepcion = @IdRecepcion);

    COMMIT TRANSACTION;
    ";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, dto);

            return rows > 0;
        }

    }
}
