namespace Microservicio_Inventarios_Bienes.Repository
{
    using Dapper;
    using Microservicio_Inventarios_Bienes.Data;
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;

    public class HistorialBienesRepository : IHistorialBienesRepository
    {
        private readonly DapperContext _context;
        public HistorialBienesRepository(DapperContext context) => _context = context;

        public async Task<IEnumerable<HistorialBienesDto>> GetAllAsync()
        {
            var query = "SELECT * FROM HistorialBienes ORDER BY Fecha DESC";
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<HistorialBienesDto>(query);
        }

        public async Task<IEnumerable<HistorialBienesDto>> GetByBienIdAsync(int idBien)
        {
            var query = "SELECT * FROM HistorialBienes WHERE IdBien=@IdBien ORDER BY Fecha DESC";
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<HistorialBienesDto>(query, new { IdBien = idBien });
        }

        public async Task<IEnumerable<HistorialBienesDto>> GetByFechaRangeAsync(DateTime fechaInicio, DateTime fechaFin)
        {
            var query = @"SELECT * FROM HistorialBienes 
                      WHERE Fecha BETWEEN @FechaInicio AND @FechaFin
                      ORDER BY Fecha DESC";
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<HistorialBienesDto>(query, new { FechaInicio = fechaInicio, FechaFin = fechaFin });
        }
    }

}
