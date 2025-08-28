namespace Microservicio_Inventarios_Bienes.Repository
{
    using Dapper;
    using Microservicio_Inventarios_Bienes.Data;
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;

    public class MovimientosStockRepository : IMovimientosStockRepository
    {
        private readonly DapperContext _context;
        public MovimientosStockRepository(DapperContext context) => _context = context;

        public async Task<IEnumerable<MovimientosStockDto>> GetAllAsync()
        {
            var query = "SELECT * FROM movimientos_stock";
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<MovimientosStockDto>(query);
        }

        public async Task<MovimientosStockDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM movimientos_stock WHERE id_movimiento=@Id";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<MovimientosStockDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateMovimientosStockDto dto)
        {
            var query = @"INSERT INTO movimientos_stock 
                      (id_bienes, id_almacen, cantidad, tipo_movimiento, observaciones)
                      VALUES (@Id_Bienes, @Id_Almacen, @Cantidad, @Tipo_Movimiento, @Observaciones);
                      SELECT CAST(SCOPE_IDENTITY() AS int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateMovimientosStockDto dto)
        {
            var query = @"UPDATE movimientos_stock
                      SET id_bienes=@Id_Bienes, id_almacen=@Id_Almacen, cantidad=@Cantidad, 
                          tipo_movimiento=@Tipo_Movimiento, observaciones=@Observaciones
                      WHERE id_movimiento=@Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { dto.Id_Bienes, dto.Id_Almacen, dto.Cantidad, dto.Tipo_Movimiento, dto.Observaciones, Id = id });
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM movimientos_stock WHERE id_movimiento=@Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }
    }

}
