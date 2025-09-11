namespace Microservicio_Inventarios_Bienes.Repository
{
    using Dapper;
    using Microservicio_Inventarios_Bienes.Data;
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;

    public class HistorialBienesRepository : IHistorialBienesRepository
    {
        private readonly DapperContext _context;
        public HistorialBienesRepository(DapperContext context) => _context = context;

        public async Task<IEnumerable<HistorialBienesDto>> GetAllAsync()
        {
            var query = @"
                SELECT 
                    IdHistorial,
                    IdBien,
                    Operacion,
                    Campo,
                    ValorAnterior,
                    ValorNuevo,
                    Fecha,
                    Usuario,
                    Diferencia,
                    StockActual,
                    IdEmpleado,
                    IdArea,
                    IdAlmacen
                FROM HistorialBienes
                ORDER BY Fecha DESC";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<HistorialBienesDto>(query);
        }

        public async Task<IEnumerable<HistorialBienesDto>> GetByBienIdAsync(int idBien)
        {
            var query = @"
                SELECT 
                    IdHistorial,
                    IdBien,
                    Operacion,
                    Campo,
                    ValorAnterior,
                    ValorNuevo,
                    Fecha,
                    Usuario,
                    Diferencia,
                    StockActual,
                    IdEmpleado,
                    IdArea,
                    IdAlmacen
                FROM HistorialBienes
                WHERE IdBien = @IdBien
                ORDER BY Fecha DESC";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<HistorialBienesDto>(query, new { IdBien = idBien });
        }

        public async Task<IEnumerable<HistorialBienesDto>> GetByFechaRangeAsync(DateTime fechaInicio, DateTime fechaFin)
        {
            var query = @"
                SELECT 
                    IdHistorial,
                    IdBien,
                    Operacion,
                    Campo,
                    ValorAnterior,
                    ValorNuevo,
                    Fecha,
                    Usuario,
                    Diferencia,
                    StockActual,
                    IdEmpleado,
                    IdArea,
                    IdAlmacen
                FROM HistorialBienes
                WHERE Fecha BETWEEN @FechaInicio AND @FechaFin
                ORDER BY Fecha DESC";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<HistorialBienesDto>(query, new { FechaInicio = fechaInicio, FechaFin = fechaFin });
        }

        public async Task<(IEnumerable<HistorialBienesDto> registros, int total)> GetPaginadoAsync(
            int page, int pageSize,
            string? searchTerm, string? operacion,
            DateTime? fechaInicio, DateTime? fechaFin)
        {
            using var connection = _context.CreateConnection();

            var conditions = new List<string>();

            if (!string.IsNullOrEmpty(searchTerm))
                conditions.Add("(Operacion LIKE @Search OR Usuario LIKE @Search OR ValorNuevo LIKE @Search)");

            if (!string.IsNullOrEmpty(operacion))
                conditions.Add("Operacion = @Operacion");

            if (fechaInicio.HasValue)
                conditions.Add("Fecha >= @FechaInicio");

            if (fechaFin.HasValue)
                conditions.Add("Fecha <= @FechaFin");

            var whereClause = conditions.Any()
                ? "WHERE " + string.Join(" AND ", conditions)
                : "";

            var query = $@"
                SELECT 
                    IdHistorial,
                    IdBien,
                    Operacion,
                    Campo,
                    ValorAnterior,
                    ValorNuevo,
                    Fecha,
                    Usuario,
                    Diferencia,
                    StockActual,
                    IdEmpleado,
                    IdArea,
                    IdAlmacen
                FROM HistorialBienes
                {whereClause}
                ORDER BY Fecha DESC
                OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;

                SELECT COUNT(*) 
                FROM HistorialBienes {whereClause};
            ";

            using var multi = await connection.QueryMultipleAsync(query, new
            {
                Search = $"%{searchTerm}%",
                Operacion = operacion,
                FechaInicio = fechaInicio,
                FechaFin = fechaFin,
                Offset = (page - 1) * pageSize,
                PageSize = pageSize
            });

            var registros = await multi.ReadAsync<HistorialBienesDto>();
            var total = await multi.ReadSingleAsync<int>();

            return (registros, total);
        }
    }
}
