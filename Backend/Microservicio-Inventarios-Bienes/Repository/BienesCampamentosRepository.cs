using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using System.Data;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class BienesCampamentosRepository : IBienesCampamentosRepository
    {
        private readonly DapperContext _context;

        public BienesCampamentosRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<BienesCampamentosDto>> GetAllAsync()
        {
            var query = "SELECT * FROM BienesCampamentos";

            using var connection = _context.CreateConnection();
            var result = await connection.QueryAsync<BienesCampamentosDto>(query);
            return result;
        }

        public async Task<BienesCampamentosDto?> GetByIdAsync(int idBc)
        {
            var query = "SELECT * FROM BienesCampamentos WHERE IdBc = @IdBc";

            using var connection = _context.CreateConnection();
            var result = await connection.QueryFirstOrDefaultAsync<BienesCampamentosDto>(
                query, new { IdBc = idBc });
            return result;
        }

        public async Task<bool> DeleteAsync(int idBc, string usuario)
        {
            var query = @"DELETE FROM BienesCampamentos WHERE IdBc = @IdBc";

            using var connection = _context.CreateConnection();
            var rowsAffected = await connection.ExecuteAsync(query, new { IdBc = idBc });
            return rowsAffected > 0;
        }

        public async Task<(List<BienesCampamentosDto> registros, int total)> GetRegistrosPaginadosAsync(
     int page,
     int pageSize,
     int idAlmacen,
     string? searchTerm = "",
     bool filtrarStockBajo = false
 )
        {
            using var connection = _context.CreateConnection();

            var parameters = new DynamicParameters();
            parameters.Add("@IdAlmacen", idAlmacen, DbType.Int32);
            parameters.Add("@Page", page, DbType.Int32);
            parameters.Add("@PageSize", pageSize, DbType.Int32);
            parameters.Add("@SearchTerm", string.IsNullOrEmpty(searchTerm) ? null : searchTerm, DbType.String);
            parameters.Add("@FiltrarStockBajo", filtrarStockBajo, DbType.Boolean);

            using var multi = await connection.QueryMultipleAsync(
                "sp_GetBienesCampamentosPaginados",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            var registros = (await multi.ReadAsync<BienesCampamentosDto>()).ToList();
            var total = await multi.ReadFirstAsync<int>();

            return (registros, total);
        }


    }
}
