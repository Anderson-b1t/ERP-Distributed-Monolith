using Dapper;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using Microservicio_Inventarios_Bienes.Data;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class SeguroRepository : ISeguroRepository
    {
        private readonly DapperContext _context;

        public SeguroRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<SeguroDto>> GetAllAsync()
        {
            var query = "SELECT * FROM seguro";

            using var connection = _context.CreateConnection();
            var seguros = await connection.QueryAsync<SeguroDto>(query);
            return seguros;
        }

        public async Task<SeguroDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM seguro WHERE id_seguro = @Id";

            using var connection = _context.CreateConnection();
            var seguro = await connection.QuerySingleOrDefaultAsync<SeguroDto>(query, new { Id = id });
            return seguro;
        }

        public async Task<int> CreateAsync(CreateSeguroDto dto)
        {
            var query = @"
                INSERT INTO seguro (id_empleado, id_tipo_seguro, id_eps)
                VALUES (@Id_Empleado, @Id_Tipo_Seguro, @Id_Eps);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using var connection = _context.CreateConnection();
            var newId = await connection.ExecuteScalarAsync<int>(query, dto);
            return newId;
        }

        public async Task<bool> UpdateAsync(int id, UpdateSeguroDto dto)
        {
            var query = @"
                UPDATE seguro SET
                    id_empleado = @Id_Empleado,
                    id_tipo_seguro = @Id_Tipo_Seguro,
                    id_eps = @Id_Eps
                WHERE id_seguro = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { dto.Id_Empleado, dto.Id_Tipo_Seguro, dto.Id_Eps, Id = id });
            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM seguro WHERE id_seguro = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { Id = id });
            return affectedRows > 0;
        }
    }
}
