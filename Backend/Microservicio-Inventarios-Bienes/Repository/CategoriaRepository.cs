using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class CategoriaRepository : ICategoriaRepository
    {
        private readonly DapperContext _context;

        public CategoriaRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<CategoriaDto>> GetAllAsync()
        {
            var query = @"
                SELECT 
                    id_categoria AS Id_Categoria,
                    nombre AS Nombre,
                    descripcion AS Descripcion,
                    id_tipo_bien AS Id_TipoBien
                FROM categorias";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<CategoriaDto>(query);
        }

        public async Task<CategoriaDto?> GetByIdAsync(int id)
        {
            var query = @"
                SELECT 
                    id_categoria AS Id_Categoria,
                    nombre AS Nombre,
                    descripcion AS Descripcion,
                    id_tipo_bien AS Id_TipoBien
                FROM categorias
                WHERE id_categoria = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<CategoriaDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateCategoriaDto dto)
        {
            var query = @"
                INSERT INTO categorias (nombre, descripcion, id_tipo_bien)
                VALUES (@Nombre, @Descripcion, @Id_TipoBien);
                SELECT CAST(SCOPE_IDENTITY() AS int);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateCategoriaDto dto)
        {
            var query = @"
                UPDATE categorias
                SET nombre = @Nombre,
                    descripcion = @Descripcion,
                    id_tipo_bien = @Id_TipoBien
                WHERE id_categoria = @Id;";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { dto.Nombre, dto.Descripcion, dto.Id_TipoBien, Id = id });
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM categorias WHERE id_categoria = @Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }

        public async Task<bool> TieneBienesAsociadosAsync(int idCategoria)
        {
            using var connection = _context.CreateConnection();

            // 1️⃣ Validar que la categoría exista
            var existsCategoriaQuery = "SELECT COUNT(1) FROM categorias WHERE id_categoria = @IdCategoria";
            var existsCategoria = await connection.ExecuteScalarAsync<int>(
                existsCategoriaQuery, new { IdCategoria = idCategoria });

            if (existsCategoria == 0)
                throw new KeyNotFoundException($"La categoría con id {idCategoria} no existe ❌");

            // 2️⃣ Verificar si algún bien está asociado a esa categoría
            var bienesQuery = "SELECT COUNT(1) FROM bienes WHERE id_categoria = @IdCategoria";
            var countBienes = await connection.ExecuteScalarAsync<int>(
                bienesQuery, new { IdCategoria = idCategoria });

            return countBienes > 0;
        }

    }
}
