using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Repository.IRepository;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class StockCampamentoRepository : IStockCampamentoRepository
    {
        private readonly DapperContext _context;
        public StockCampamentoRepository(DapperContext context) => _context = context;

        // 1. Obtener stock por almacén
        public async Task<IEnumerable<StockCampamento>> GetStockPorAlmacenAsync(int idAlmacen)
        {
            var sql = @"SELECT * 
                        FROM StockCampamento 
                        WHERE IdAlmacen = @IdAlmacen";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<StockCampamento>(sql, new { IdAlmacen = idAlmacen });
        }

        // 2. Obtener stock de un bien en un almacén
        public async Task<StockCampamento?> GetStockPorBienAsync(int idBien, int idAlmacen)
        {
            var sql = @"SELECT * 
                        FROM StockCampamento 
                        WHERE IdBienes = @IdBien AND IdAlmacen = @IdAlmacen";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<StockCampamento>(sql, new { IdBien = idBien, IdAlmacen = idAlmacen });
        }

        // 3. Insertar nuevo registro de stock
        public async Task<int> InsertarStockAsync(StockCampamento stock)
        {
            var sql = @"
                INSERT INTO StockCampamento (IdBienes, IdAlmacen, Cantidad, FechaActualizacion)
                VALUES (@IdBienes, @IdAlmacen, @Cantidad, GETDATE());
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, stock);
        }

        // 4. Actualizar stock existente (sumar/restar cantidad)
        public async Task<bool> ActualizarStockAsync(int idBien, int idAlmacen, int cantidad)
        {
            var sql = @"
                UPDATE StockCampamento
                SET Cantidad = Cantidad + @Cantidad,
                    FechaActualizacion = GETDATE()
                WHERE IdBienes = @IdBien AND IdAlmacen = @IdAlmacen";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(sql, new { IdBien = idBien, IdAlmacen = idAlmacen, Cantidad = cantidad });
            return rows > 0;
        }



    }
}
