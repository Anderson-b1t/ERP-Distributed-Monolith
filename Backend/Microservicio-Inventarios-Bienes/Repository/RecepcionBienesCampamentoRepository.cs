using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using System.Data;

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
        public async Task<(bool Success, string Message)> ConfirmarRecepcionAsync(ConfirmarRecepcionDto dto, string usuario)
        {
            using var connection = _context.CreateConnection();

            var result = await connection.QueryFirstOrDefaultAsync<dynamic>(
                "sp_ConfirmarRecepcionAlmacen",
                new
                {
                    dto.IdRecepcion,
                    dto.CantidadRecibida,
                    dto.ObservacionRecepcion,
                    Usuario = usuario
                },
                commandType: CommandType.StoredProcedure
            );

            if (result == null)
                return (false, "No se obtuvo respuesta del procedimiento.");

            return ((int)result.Success == 1, (string)result.Message);
        }



    }
}
