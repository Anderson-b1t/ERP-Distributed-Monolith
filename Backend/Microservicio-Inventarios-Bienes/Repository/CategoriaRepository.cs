namespace Microservicio_Inventarios_Bienes.Repository
{
    using Dapper;
    using Microservicio_Inventarios_Bienes.Data;
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;

    public class CategoriaRepository : ICategoriaRepository
    {
        private readonly DapperContext _context;
        public CategoriaRepository(DapperContext context) => _context = context;

        public async Task<IEnumerable<CategoriaDto>> GetAllAsync()
        {
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<CategoriaDto>("SELECT * FROM categorias");
        }

        public async Task<CategoriaDto?> GetByIdAsync(int id)
        {
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<CategoriaDto>(
                "SELECT * FROM categorias WHERE id_categoria = @Id", new { Id = id });
        }

        public async Task<int> CreateAsync(CreateCategoriaDto dto)
        {
            var query = @"INSERT INTO categorias (nombre, descripcion)
                      VALUES (@Nombre, @Descripcion);
                      SELECT CAST(SCOPE_IDENTITY() AS int);";
            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateCategoriaDto dto)
        {
            var query = @"UPDATE categorias SET nombre=@Nombre, descripcion=@Descripcion
                      WHERE id_categoria=@Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { dto.Nombre, dto.Descripcion, Id = id });
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync("DELETE FROM categorias WHERE id_categoria=@Id", new { Id = id });
            return rows > 0;
        }
    }

}
