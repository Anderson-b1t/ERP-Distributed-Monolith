using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class EmpresaRepository : IEmpresaRepository
    {
        private readonly DapperContext _context;

        public EmpresaRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<EmpresaDto>> GetAllAsync()
        {
            var query = "SELECT id_empresa AS Id_Empresa, ruc AS Ruc, nombre AS Nombre, direccion AS Direccion FROM empresa";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<EmpresaDto>(query);
        }

        public async Task<EmpresaDto?> GetByIdAsync(int id)
        {
            var query = "SELECT id_empresa AS Id_Empresa, ruc AS Ruc, nombre AS Nombre, direccion AS Direccion FROM empresa WHERE id_empresa = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<EmpresaDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateEmpresaDto dto)
        {
            var query = @"
                INSERT INTO empresa (ruc, nombre, direccion)
                VALUES (@Ruc, @Nombre, @Direccion);
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateEmpresaDto dto)
        {
            var query = @"
                UPDATE empresa
                SET ruc = @Ruc,
                    nombre = @Nombre,
                    direccion = @Direccion
                WHERE id_empresa = @Id
            ";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new
            {
                dto.Ruc,
                dto.Nombre,
                dto.Direccion,
                Id = id
            });
            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM empresa WHERE id_empresa = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { Id = id });
            return affectedRows > 0;
        }
    }
}
