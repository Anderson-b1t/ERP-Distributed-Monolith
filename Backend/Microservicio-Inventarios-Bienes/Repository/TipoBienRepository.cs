namespace Microservicio_Inventarios_Bienes.Repository
{
    using Dapper;
    using Microservicio_Inventarios_Bienes.Data;
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;

    public class TipoBienRepository : ITipoBienRepository
    {
        private readonly DapperContext _context;
        public TipoBienRepository(DapperContext context) => _context = context;

        public async Task<IEnumerable<TipoBienDto>> GetAllAsync()
        {
            var query = "SELECT * FROM TipoBien";
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<TipoBienDto>(query);
        }

        public async Task<TipoBienDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM TipoBien WHERE id_tipo_bien=@Id";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<TipoBienDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateTipoBienDto dto)
        {
            var query = @"INSERT INTO TipoBien (nombre, descripcion)
                      VALUES (@Nombre, @Descripcion);
                      SELECT CAST(SCOPE_IDENTITY() AS int);";
            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateTipoBienDto dto)
        {
            var query = @"UPDATE TipoBien
                      SET nombre=@Nombre, descripcion=@Descripcion
                      WHERE id_tipo_bien=@Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { dto.Nombre, dto.Descripcion, Id = id });
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM TipoBien WHERE id_tipo_bien=@Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }
    }

}
