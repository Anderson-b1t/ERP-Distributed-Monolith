using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class TipoSeguroRepository : ITipoSeguroRepository
    {
        private readonly DapperContext _context;

        public TipoSeguroRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<TipoSeguroDto>> GetAllAsync()
        {
            var query = "SELECT * FROM tipo_seguro";

            using var connection = _context.CreateConnection();
            var lista = await connection.QueryAsync<TipoSeguroDto>(query);
            return lista;
        }

        public async Task<TipoSeguroDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM tipo_seguro WHERE id_tipo_seguro = @Id";

            using var connection = _context.CreateConnection();
            var entity = await connection.QuerySingleOrDefaultAsync<TipoSeguroDto>(query, new { Id = id });
            return entity;
        }

        public async Task<int> CreateAsync(CreateTipoSeguroDto dto)
        {
            var query = @"
                INSERT INTO tipo_seguro (nombre, descripcion, porcentaje, obligatorio)
                VALUES (@Nombre, @Descripcion, @Porcentaje, @Obligatorio);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using var connection = _context.CreateConnection();
            var newId = await connection.ExecuteScalarAsync<int>(query, dto);
            return newId;
        }

        public async Task<bool> UpdateAsync(int id, UpdateTipoSeguroDto dto)
        {
            var query = @"
                UPDATE tipo_seguro SET
                    nombre = @Nombre,
                    descripcion = @Descripcion,
                    porcentaje = @Porcentaje,
                    obligatorio = @Obligatorio
                WHERE id_tipo_seguro = @Id";

            using var connection = _context.CreateConnection();
            var rowsAffected = await connection.ExecuteAsync(query, new { dto.Nombre, dto.Descripcion, dto.Porcentaje, dto.Obligatorio, Id = id });
            return rowsAffected > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM tipo_seguro WHERE id_tipo_seguro = @Id";

            using var connection = _context.CreateConnection();
            var rowsAffected = await connection.ExecuteAsync(query, new { Id = id });
            return rowsAffected > 0;
        }
    }
}
