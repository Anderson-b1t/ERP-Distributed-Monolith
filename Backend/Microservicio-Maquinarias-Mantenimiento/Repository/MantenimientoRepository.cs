using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using Microsoft.EntityFrameworkCore;
using System.Data;


namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class MantenimientoRepository: IMantenimientoRepository
    {
        private readonly DapperContext _context;
        public MantenimientoRepository(DapperContext con)
        {
            _context = con;

        }
        public async Task<PagRespuestaDto<MantenimientoDto>> GetMantenimientosFiltradosPaginadosREPO(
            int page, int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            using var conexion = _context.CreateConnection();

            var query = "dbo.sp_ListarMantenimientoPaginado";

            // 1. Ejecutamos el SP para obtener mantenimientos + total
            var multi = await conexion.QueryMultipleAsync(query, new
            {
                Page = page,
                PageSize = pageSize,
                SearchTerm = string.IsNullOrWhiteSpace(searchTerm) ? "" : searchTerm, // 👈 nunca NULL, mejor ""
                FechaInicio = fechaInicio,
                FechaFin = fechaFin
            }, commandType: CommandType.StoredProcedure);

            var mantenimientos = (await multi.ReadAsync<MantenimientoDto>()).ToList();
            var total = await multi.ReadSingleAsync<int>();

            // 2. Si hay mantenimientos, obtenemos los detalles
            if (mantenimientos.Any())
            {
                var ids = mantenimientos.Select(m => m.Id_mantenimiento).ToList();

                var detalles = await conexion.QueryAsync<DetalleMantenimientoDto>(
                    @"SELECT d.Id_detalle, d.Id_mantenimiento, d.Id_bien_repuesto, 
                     b.Nombre AS NombreRepuesto, d.Cantidad
              FROM DetalleMantenimiento d
              INNER JOIN Bienes b ON d.Id_bien_repuesto = b.Id_bienes
              WHERE d.Id_mantenimiento IN @Ids", new { Ids = ids });

                // 3. Relacionamos en memoria
                foreach (var m in mantenimientos)
                {
                    m.Detalles = detalles.Where(d => d.Id_mantenimiento == m.Id_mantenimiento).ToList();
                }
            }

            // 4. Retornamos paginado
            return new PagRespuestaDto<MantenimientoDto>
            {
                Registros = mantenimientos,
                Total = total
            };
        }

        public async Task<int> CreateRegMantenimientoREPO(RegistroMantenimientoDto dto, string user)
        {
            var ahora = DateTime.Now;

            if (dto.Fecha.HasValue)
            {

                dto.Fecha = dto.Fecha.Value.Date
                    .AddHours(ahora.Hour)
                    .AddMinutes(ahora.Minute)
                    .AddSeconds(ahora.Second);
            }
            else
            {
                dto.Fecha = DateTime.Now;
            }


            using var connection = _context.CreateConnection();

            // Construir DataTable para pasar como TVP
            var detalles = new DataTable();
            detalles.Columns.Add("Id_bien_repuesto", typeof(int));
            detalles.Columns.Add("Cantidad", typeof(int));

            foreach (var d in dto.Detalles)
            {
                detalles.Rows.Add(d.Id_bien_repuesto, d.cantidad);
            }

            var parameters = new DynamicParameters();
            parameters.Add("@Id_maquina", dto.Id_maquina);
            parameters.Add("@Fecha", dto.Fecha);
            parameters.Add("@Tipo", dto.Tipo);
            parameters.Add("@Descripcion", dto.Descripcion);
            parameters.Add("@Costo", dto.Costo);
            parameters.Add("@Id_responsable", dto.Id_responsable);
            parameters.Add("@Detalles", detalles.AsTableValuedParameter("dbo.DetalleMantenimientoType"));

            // Ejecutar el SP
            int nuevoIdMantenimiento = await connection.ExecuteScalarAsync<int>(
                "sp_InsertarMantenimientoConDetalles",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return nuevoIdMantenimiento;
        }


        // ===========================
        // 📂 Repositorio
        // ===========================
        public async Task<IEnumerable<MantenimientoDto>> GetMantenimientosFiltradosParaExportarREPO(
            string searchTerm,
            DateTime? fechaInicio,
            DateTime? fechaFin)
        {
            using var conexion = _context.CreateConnection();

            // 🔹 Query sin paginación — solo filtrado
            var sql = @"
        SELECT 
            m.Id_mantenimiento,
            m.Id_maquina,
            b.Nombre AS NombreMaquina,
            m.Fecha,
            m.Tipo,
            m.Descripcion,
            m.Costo,
            m.Id_responsable,
            e.Nombres AS NombreResponsable
        FROM dbo.Mantenimiento m
        INNER JOIN dbo.Bienes b ON m.Id_maquina = b.Id_bienes
        INNER JOIN dbo.Empleados e ON m.Id_responsable = e.Id_empleado
        WHERE
            (b.Nombre LIKE '%' + @SearchTerm + '%' OR e.Nombres LIKE '%' + @SearchTerm + '%')
            AND (@FechaInicio IS NULL OR m.Fecha >= @FechaInicio)
            AND (@FechaFin IS NULL OR m.Fecha <= @FechaFin)
        ORDER BY m.Fecha DESC;
    ";

            var mantenimientos = (await conexion.QueryAsync<MantenimientoDto>(
                sql,
                new
                {
                    SearchTerm = string.IsNullOrWhiteSpace(searchTerm) ? "" : searchTerm,
                    FechaInicio = fechaInicio,
                    FechaFin = fechaFin
                }
            )).ToList();

            // 🔹 Cargar detalles (repuestos) asociados
            if (mantenimientos.Any())
            {
                var ids = mantenimientos.Select(m => m.Id_mantenimiento).ToList();

                var detalles = await conexion.QueryAsync<DetalleMantenimientoDto>(@"
            SELECT 
                d.Id_detalle, 
                d.Id_mantenimiento, 
                d.Id_bien_repuesto, 
                b.Nombre AS NombreRepuesto, 
                d.Cantidad
            FROM DetalleMantenimiento d
            INNER JOIN Bienes b ON d.Id_bien_repuesto = b.Id_bienes
            WHERE d.Id_mantenimiento IN @Ids", new { Ids = ids });

                foreach (var m in mantenimientos)
                {
                    m.Detalles = detalles.Where(d => d.Id_mantenimiento == m.Id_mantenimiento).ToList();
                }
            }

            return mantenimientos;
        }


    }
}
