using System.Data;
using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class ControlStockCategoriaRepository : IControlStockCategoriaRepository
    {
        private readonly DapperContext _context;

        public ControlStockCategoriaRepository(DapperContext context)
        {
            _context = context;
        }

        // 🔹 Obtener todos los controles de stock por categoría
        public async Task<IEnumerable<ControlStockCategoriaDto>> GetAllAsync()
        {
            var query = "SELECT * FROM ControlStockCategoria";
            using (var connection = _context.CreateConnection())
            {
                return await connection.QueryAsync<ControlStockCategoriaDto>(query);
            }
        }

        // 🔹 Obtener un control de stock específico
        public async Task<ControlStockCategoriaDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM ControlStockCategoria WHERE IdControlStock = @Id";
            using (var connection = _context.CreateConnection())
            {
                return await connection.QueryFirstOrDefaultAsync<ControlStockCategoriaDto>(query, new { Id = id });
            }
        }

        // 🔹 Crear nuevo registro
        public async Task<int> CreateAsync(CreateControlStockCategoriaDto dto)
        {
            var query = @"
                INSERT INTO ControlStockCategoria (IdCategoria, IdAlmacen, CantidadMinima, UsuarioConfig, FechaCreacion)
                VALUES (@IdCategoria, @IdAlmacen, @CantidadMinima, @UsuarioConfig, GETDATE());
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using (var connection = _context.CreateConnection())
            {
                return await connection.ExecuteScalarAsync<int>(query, dto);
            }
        }

        // 🔹 Actualizar registro
        public async Task<int> UpdateAsync(UpdateControlStockCategoriaDto dto)
        {
            var query = @"
                UPDATE ControlStockCategoria
                SET CantidadMinima = @CantidadMinima,
                    UsuarioConfig = @UsuarioConfig
                WHERE IdControlStock = @IdControlStock";

            using (var connection = _context.CreateConnection())
            {
                return await connection.ExecuteAsync(query, dto);
            }
        }

        // 🔹 Eliminar registro
        public async Task<int> DeleteAsync(int id)
        {
            var query = "DELETE FROM ControlStockCategoria WHERE IdControlStock = @Id";
            using (var connection = _context.CreateConnection())
            {
                return await connection.ExecuteAsync(query, new { Id = id });
            }
        }
    }
}
