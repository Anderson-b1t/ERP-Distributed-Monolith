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
            var query = "SELECT * FROM stock";
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<StockDto>(query);
        }

        public async Task<StockDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM stock WHERE id_stock=@Id";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<StockDto>(query, new { Id = id });
        }


        public async Task<StockDto?> GetByBienIdAsync(int idBien)
        {
            var query = "SELECT * FROM stock WHERE id_bienes = @IdBien";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<StockDto>(query, new { IdBien = idBien });
        }


        public async Task<int> CreateAsync(CreateStockDto dto)
        {
            var query = @"
                INSERT INTO stock (id_bienes, id_almacen, cantidad, tipo_movimiento, fecha)
                VALUES (@Id_Bienes, @Id_Almacen, @Cantidad, @Tipo_movimiento, @Fecha);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateStockDto dto)
        {
            var query = @"
                UPDATE stock 
                SET id_bienes = @Id_Bienes, 
                    id_almacen = @Id_Almacen, 
                    cantidad = cantidad + @Cantidad,
                    tipo_movimiento = @Tipo_movimiento,
                    fecha = Fecha
                WHERE id_stock = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query,
                new { dto.Id_Bienes, dto.Id_Almacen, dto.Cantidad, dto.Tipo_movimiento, dto.Fecha, Id = id });

            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM stock WHERE id_stock=@Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }
    }
}
