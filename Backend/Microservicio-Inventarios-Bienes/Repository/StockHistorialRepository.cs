using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using System.Data;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class StockHistorialRepository : IStockHistorialRepository
    {
        private readonly DapperContext _context;
        public StockHistorialRepository(DapperContext context) => _context = context;

        // ✅ Insertar nuevo historial
        public async Task<int> InsertAsync(StockHistorialDto historial)
        {
            var query = @"
                INSERT INTO StockHistorial
                (IdStock, IdBienes, IdAlmacen, Cantidad, TipoMovimiento, PrecioUnitario, Observacion, Usuario, 
                 PrecioUnitarioAnterior, PrecioUnitarioNuevo)
                VALUES (@IdStock, @IdBienes, @IdAlmacen, @Cantidad, @TipoMovimiento, @PrecioUnitario, @Observacion, @Usuario,
                        @PrecioUnitarioAnterior, @PrecioUnitarioNuevo);
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";

            using var connection = _context.CreateConnection();
            var id = await connection.QuerySingleAsync<int>(query, historial);
            return id;
        }

        // ✅ Obtener por Id
        public async Task<StockHistorialDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM StockHistorial WHERE IdHistorial = @IdHistorial";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<StockHistorialDto>(query, new { IdHistorial = id });
        }

        // ✅ Listar todos
        public async Task<IEnumerable<StockHistorialDto>> GetAllAsync()
        {
            var query = "SELECT * FROM StockHistorial ORDER BY FechaMovimiento DESC";
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<StockHistorialDto>(query);
        }
    }
}
