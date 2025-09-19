using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using System.Data;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class movimientosStockRepository : ImovimientosStockRepository
    {
        private readonly DapperContext _context;
        public movimientosStockRepository(DapperContext context) => _context = context;

        // Obtener todos los movimientos
        public async Task<IEnumerable<movimientosStockDto>> GetAllAsync()
        {
            var query = @"SELECT id_movimiento AS IdMovimiento,
                                 id_bienes AS IdBienes,
                                 id_almacen AS IdAlmacen,
                                 cantidad AS Cantidad,
                                 tipo_movimiento AS TipoMovimiento,
                                 fecha AS Fecha,
                                 observaciones AS Observaciones
                          FROM movimientos_stock";

            using (var connection = _context.CreateConnection())
            {
                var result = await connection.QueryAsync<movimientosStockDto>(query);
                return result.ToList();
            }
        }

        // Obtener un movimiento por Id
        public async Task<movimientosStockDto?> GetByIdAsync(int idMovimiento)
        {
            var query = @"SELECT id_movimiento AS IdMovimiento,
                                 id_bienes AS IdBienes,
                                 id_almacen AS IdAlmacen,
                                 cantidad AS Cantidad,
                                 tipo_movimiento AS TipoMovimiento,
                                 fecha AS Fecha,
                                 observaciones AS Observaciones
                          FROM movimientos_stock
                          WHERE id_movimiento = @IdMovimiento";

            using (var connection = _context.CreateConnection())
            {
                return await connection.QueryFirstOrDefaultAsync<movimientosStockDto>(query, new { IdMovimiento = idMovimiento });
            }
        }

        // Crear un nuevo movimiento
        public async Task<int> CreateAsync(MovimientosStockCreateDto dto)
        {
            var query = @"INSERT INTO movimientos_stock (id_bienes, id_almacen, cantidad, tipo_movimiento, fecha, observaciones)
                          VALUES (@IdBienes, @IdAlmacen, @Cantidad, @TipoMovimiento, @Fecha, @Observaciones);
                          SELECT CAST(SCOPE_IDENTITY() as int);";

            using (var connection = _context.CreateConnection())
            {
                var id = await connection.ExecuteScalarAsync<int>(query, dto);
                return id;
            }
        }

        // Actualizar un movimiento
        public async Task<bool> UpdateAsync(movimientosStockDto dto)
        {
            var query = @"UPDATE movimientos_stock
                          SET id_bienes = @IdBienes,
                              id_almacen = @IdAlmacen,
                              cantidad = @Cantidad,
                              tipo_movimiento = @TipoMovimiento,
                              fecha = @Fecha,
                              observaciones = @Observaciones
                          WHERE id_movimiento = @IdMovimiento";

            using (var connection = _context.CreateConnection())
            {
                var rows = await connection.ExecuteAsync(query, dto);
                return rows > 0;
            }
        }

        // Eliminar un movimiento
        public async Task<bool> DeleteAsync(int idMovimiento)
        {
            var query = @"DELETE FROM movimientos_stock WHERE id_movimiento = @IdMovimiento";

            using (var connection = _context.CreateConnection())
            {
                var rows = await connection.ExecuteAsync(query, new { IdMovimiento = idMovimiento });
                return rows > 0;
            }
        }
    }
}

