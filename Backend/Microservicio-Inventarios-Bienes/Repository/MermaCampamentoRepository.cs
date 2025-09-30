using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using System.Data;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class MermaCampamentoRepository : IMermaCampamentoRepository
    {
        private readonly DapperContext _context;
        public MermaCampamentoRepository(DapperContext context) => _context = context;

        // ✅ Insertar una nueva merma
        public async Task<int> AddAsync(MermaCampamento merma)
        {
            var query = @"
                INSERT INTO MermaCampamento 
                (IdRecepcion, IdBsa, IdBienes, IdAlmacen, CantidadAsignada, CantidadRecibida, CantidadFaltante, Usuario, Observacion)
                VALUES (@IdRecepcion, @IdBsa, @IdBienes, @IdAlmacen, @CantidadAsignada, @CantidadRecibida, @CantidadFaltante, @Usuario, @Observacion);
                SELECT CAST(SCOPE_IDENTITY() as int);";

            using var connection = _context.CreateConnection();
            var id = await connection.ExecuteScalarAsync<int>(query, merma);
            return id;
        }

        // ✅ Obtener por Id
        public async Task<MermaCampamento?> GetByIdAsync(int id)
        {

            var query = @"
                SELECT 
                    m.IdMerma,
                    m.IdRecepcion,
                    m.IdBsa,
                    m.IdBienes,
                    b.nombre AS NombreBien,      
                    m.IdAlmacen,
                    a.nombre AS NombreAlmacen,     
                    m.CantidadAsignada,
                    m.CantidadRecibida,
                    m.CantidadFaltante,
                    m.FechaRegistro,
                    m.Usuario,
                    m.Observacion
                FROM MermaCampamento m
                INNER JOIN Bienes b ON m.IdBienes = b.id_bienes
                INNER JOIN Almacen a ON m.IdAlmacen = a.id_almacen
                WHERE m.IdMerma = @IdMerma;";


            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<MermaCampamento>(query, new { IdMerma = id });
        }

        // ✅ Listar todas
        public async Task<IEnumerable<MermaCampamento>> GetAllAsync()
        {
            var query = @"
                SELECT 
                    m.IdMerma,
                    m.IdRecepcion,
                    m.IdBsa,
                    m.IdBienes,
                    b.nombre AS NombreBien,      
                    m.IdAlmacen,
                    a.nombre AS NombreAlmacen,     
                    m.CantidadAsignada,
                    m.CantidadRecibida,
                    m.CantidadFaltante,
                    m.FechaRegistro,
                    m.Usuario,
                    m.Observacion
                FROM MermaCampamento m
                INNER JOIN Bienes b ON m.IdBienes = b.id_bienes
                INNER JOIN Almacen a ON m.IdAlmacen = a.id_almacen
                ORDER BY m.FechaRegistro DESC;";


            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<MermaCampamento>(query);
        }

        public async Task<IEnumerable<MermaCampamento>> GetByAlmacenAsync(int idAlmacen)
        {
            var query = @"
                SELECT 
                    m.IdMerma,
                    m.IdRecepcion,
                    m.IdBsa,
                    m.IdBienes,
                    b.nombre AS NombreBien,      
                    m.IdAlmacen,
                    a.nombre AS NombreAlmacen,     
                    m.CantidadAsignada,
                    m.CantidadRecibida,
                    m.CantidadFaltante,
                    m.FechaRegistro,
                    m.Usuario,
                    m.Observacion
                FROM MermaCampamento m
                INNER JOIN Bienes b ON m.IdBienes = b.id_bienes
                INNER JOIN Almacen a ON m.IdAlmacen = a.id_almacen
                WHERE m.IdAlmacen = @IdAlmacen
                ORDER BY m.FechaRegistro DESC;";


            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<MermaCampamento>(query, new { IdAlmacen = idAlmacen });
        }


        public async Task<(IEnumerable<MermaCampamento> Data, int TotalRegistros)> BuscarMermasAsync(
    int? idAlmacen,
    string? nombreBien,
    DateTime? fechaInicio,
    DateTime? fechaFin,
    int page,
    int pageSize)
        {
            var sqlBase = @"
        FROM MermaCampamento m
        INNER JOIN Bienes b ON m.IdBienes = b.id_bienes
        INNER JOIN Almacen a ON m.IdAlmacen = a.id_almacen
        WHERE 1=1
    ";

            var parametros = new DynamicParameters();

            // Filtro por Almacén
            if (idAlmacen.HasValue && idAlmacen.Value > 0)
            {
                sqlBase += " AND m.IdAlmacen = @IdAlmacen";
                parametros.Add("IdAlmacen", idAlmacen.Value);
            }

            // Filtro por nombre de Bien (busqueda parcial)
            if (!string.IsNullOrEmpty(nombreBien))
            {
                sqlBase += " AND b.nombre LIKE @NombreBien";
                parametros.Add("NombreBien", $"%{nombreBien}%");
            }

            // Filtro por rango de fechas
            if (fechaInicio.HasValue)
            {
                sqlBase += " AND m.FechaRegistro >= @FechaInicio";
                parametros.Add("FechaInicio", fechaInicio.Value);
            }
            if (fechaFin.HasValue)
            {
                sqlBase += " AND m.FechaRegistro <= @FechaFin";
                parametros.Add("FechaFin", fechaFin.Value);
            }

            // Consulta de total
            var countSql = $"SELECT COUNT(*) {sqlBase}";

            // Consulta paginada
            var dataSql = $@"
        SELECT 
            m.IdMerma,
            m.IdRecepcion,
            m.IdBsa,
            m.IdBienes,
            b.nombre AS NombreBien,      
            m.IdAlmacen,
            a.nombre AS NombreAlmacen,     
            m.CantidadAsignada,
            m.CantidadRecibida,
            m.CantidadFaltante,
            m.FechaRegistro,
            m.Usuario,
            m.Observacion
        {sqlBase}
        ORDER BY m.FechaRegistro DESC
        OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;";

            parametros.Add("Offset", (page - 1) * pageSize);
            parametros.Add("PageSize", pageSize);

            using var connection = _context.CreateConnection();

            var total = await connection.ExecuteScalarAsync<int>(countSql, parametros);
            var data = await connection.QueryAsync<MermaCampamento>(dataSql, parametros);

            return (data, total);
        }




    }
}
