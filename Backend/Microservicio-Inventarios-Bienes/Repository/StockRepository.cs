namespace Microservicio_Inventarios_Bienes.Repository
{
    using Dapper;
    using Microservicio_Inventarios_Bienes.Data;
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using System.Data;

    public class StockRepository : IStockRepository
    {
        private readonly DapperContext _context;
        public StockRepository(DapperContext context) => _context = context;

        public async Task<IEnumerable<StockDto>> GetAllAsync()
        {
            var query = @"
        SELECT 
            Id_Stock AS Id_Stock,
            Id_Bienes AS Id_Bienes,
            Id_Almacen AS Id_Almacen,
            Cantidad,
            Fecha,
            Tipo_Movimiento AS Tipo_movimiento,
            Precio_Unitario AS PrecioUnitario,
            Observacion
        FROM Stock
    ";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<StockDto>(query);
        }


        public async Task<StockDto?> GetByIdAsync(int id)
        {
            var query = @"
        SELECT 
            Id_Stock AS Id_Stock,
            Id_Bienes AS Id_Bienes,
            Id_Almacen AS Id_Almacen,
            Cantidad,
            Fecha,
            Tipo_Movimiento AS Tipo_movimiento,
            Precio_Unitario AS PrecioUnitario,
            Observacion
        FROM Stock
        WHERE Id_Stock = @Id
    ";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<StockDto>(query, new { Id = id });
        }

        public async Task<StockDto?> GetByBienIdAsync(int idBien)
        {
            var query = @"
        SELECT 
            Id_Stock AS Id_Stock,
            Id_Bienes AS Id_Bienes,
            Id_Almacen AS Id_Almacen,
            Cantidad,
            Fecha,
            Tipo_Movimiento AS Tipo_movimiento,
            Precio_Unitario AS PrecioUnitario,
            Observacion
        FROM Stock
        WHERE Id_Bienes = @IdBien
    ";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<StockDto>(query, new { IdBien = idBien });
        }

        public async Task<int> CreateAsync(CreateStockDto dto)
        {
            var query = @"
                INSERT INTO stock (id_bienes, id_almacen, cantidad, tipo_movimiento, fecha, precio_unitario, observacion)
                VALUES (@Id_Bienes, @Id_Almacen, @Cantidad, @Tipo_movimiento, @Fecha, @PrecioUnitario, @Observacion);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateStockAsync(int idStock, UpdateStockDto dto, string usuario)
        {
            using var connection = _context.CreateConnection();

            var parameters = new
            {
                IdStock = idStock,
                IdBien = dto.Id_Bienes,
                IdAlmacen = dto.Id_Almacen,
                Cantidad = dto.Cantidad,
                TipoMovimiento = dto.Tipo_movimiento,
                Fecha = dto.Fecha,
                PrecioUnitario = dto.PrecioUnitario,
                Observacion = dto.Observacion,
                Usuario = usuario
            };

            var rows = await connection.ExecuteAsync(
                "sp_ActualizarStock",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM stock WHERE id_stock = @Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }
    }
}
