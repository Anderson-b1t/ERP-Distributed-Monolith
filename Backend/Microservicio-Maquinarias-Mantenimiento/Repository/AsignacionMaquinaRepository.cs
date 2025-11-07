using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using System.Data;
using System.Resources;
using System.Security.Cryptography;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class AsignacionMaquinaRepository: IAsignacionMaquinaRepository
    {
        private readonly DapperContext _context;
        public AsignacionMaquinaRepository(DapperContext con)
        {
            _context = con;

        }

        //    public async Task<PagRespuestaDto<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosPaginadosREPO(
        //        int page, int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        //    {
        //        using var conexion = _context.CreateConnection();

        //        var query = @"
        //-- 1️⃣ Consulta principal (solo registros de máquinas)
        //SELECT 
        //    h.id_historial,
        //    h.id_asignacion_bien,
        //    h.id_bienes,
        //    h.nombre_bien,
        //    h.id_empleado,
        //    h.nombre_empleado,
        //    h.id_almacen,
        //    h.cantidad_entregada,
        //    h.fecha_asignacion,
        //    h.fecha_devolucion,
        //    h.observacion,
        //    h.nombre_almacen
        //FROM dbo.historialAsignacion h
        //INNER JOIN dbo.bienes b ON b.id_bienes = h.id_bienes
        //WHERE
        //    b.id_categoria = 2 -- ✅ Solo máquinas
        //    AND (
        //        @searchTerm IS NULL
        //        OR h.nombre_empleado LIKE '%' + @searchTerm + '%'
        //        OR h.nombre_bien LIKE '%' + @searchTerm + '%'
        //        OR h.nombre_almacen LIKE '%' + @searchTerm + '%'
        //    )
        //    AND (
        //        (@fechaInicio IS NULL AND @fechaFin IS NULL)
        //        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NULL AND h.fecha_asignacion >= @fechaInicio)
        //        OR (@fechaInicio IS NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion <= @fechaFin)
        //        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion BETWEEN @fechaInicio AND @fechaFin)
        //    )
        //ORDER BY h.id_historial DESC
        //OFFSET (@offset) ROWS FETCH NEXT (@pageSize) ROWS ONLY;

        //-- 2️⃣ Contador total (sin paginación)
        //SELECT COUNT(*)
        //FROM dbo.historialAsignacion h
        //INNER JOIN dbo.bienes b ON b.id_bienes = h.id_bienes
        //WHERE
        //    b.id_categoria = 2
        //    AND (
        //        @searchTerm IS NULL
        //        OR h.nombre_empleado LIKE '%' + @searchTerm + '%'
        //        OR h.nombre_bien LIKE '%' + @searchTerm + '%'
        //        OR h.nombre_almacen LIKE '%' + @searchTerm + '%'
        //    )
        //    AND (
        //        (@fechaInicio IS NULL AND @fechaFin IS NULL)
        //        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NULL AND h.fecha_asignacion >= @fechaInicio)
        //        OR (@fechaInicio IS NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion <= @fechaFin)
        //        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion BETWEEN @fechaInicio AND @fechaFin)
        //    );
        //";

        //        var multi = await conexion.QueryMultipleAsync(query, new
        //        {
        //            searchTerm = string.IsNullOrWhiteSpace(searchTerm) ? null : searchTerm,
        //            fechaInicio,
        //            fechaFin,
        //            offset = (page - 1) * pageSize,
        //            pageSize
        //        });

        //        var registros = (await multi.ReadAsync<HistorialAsignacionDto>()).ToList();
        //        var total = await multi.ReadSingleAsync<int>();

        //        return new PagRespuestaDto<HistorialAsignacionDto>
        //        {
        //            Registros = registros,
        //            Total = total
        //        };
        //    }
        public async Task<PagRespuestaDto<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosPaginadosREPO(
        int page, int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            using var conexion = _context.CreateConnection();

            var query = @"
-- 1️⃣ Consulta principal (solo registros de máquinas)
SELECT 
    h.id_historial           AS IdHistorial,
    h.id_asignacion_bien     AS IdAsignacionBien,
    h.id_bienes              AS IdBienes,
    h.nombre_bien            AS NombreBien,
    h.id_empleado            AS IdEmpleado,
    h.nombre_empleado        AS NombreEmpleado,
    h.id_almacen             AS IdAlmacen,
    CAST(h.cantidad_entregada AS decimal(18,2)) AS CantidadEntregada,
    h.fecha_asignacion       AS FechaAsignacion,
    h.fecha_devolucion       AS FechaDevolucion,
    h.observacion            AS Observacion,
    h.nombre_almacen         AS NombreAlmacen
FROM dbo.historialAsignacion h
INNER JOIN dbo.bienes b ON b.id_bienes = h.id_bienes
WHERE
    b.id_categoria = 2 -- Solo máquinas
    AND (
        @searchTerm IS NULL
        OR h.nombre_empleado LIKE '%' + @searchTerm + '%'
        OR h.nombre_bien LIKE '%' + @searchTerm + '%'
        OR h.nombre_almacen LIKE '%' + @searchTerm + '%'
    )
    AND (
        (@fechaInicio IS NULL AND @fechaFin IS NULL)
        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NULL AND h.fecha_asignacion >= @fechaInicio)
        OR (@fechaInicio IS NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion <= @fechaFin)
        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion BETWEEN @fechaInicio AND @fechaFin)
    )
ORDER BY h.id_historial DESC
OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY;

-- 2️⃣ Contador total (sin paginación)
SELECT COUNT(*)
FROM dbo.historialAsignacion h
INNER JOIN dbo.bienes b ON b.id_bienes = h.id_bienes
WHERE
    b.id_categoria = 2
    AND (
        @searchTerm IS NULL
        OR h.nombre_empleado LIKE '%' + @searchTerm + '%'
        OR h.nombre_bien LIKE '%' + @searchTerm + '%'
        OR h.nombre_almacen LIKE '%' + @searchTerm + '%'
    )
    AND (
        (@fechaInicio IS NULL AND @fechaFin IS NULL)
        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NULL AND h.fecha_asignacion >= @fechaInicio)
        OR (@fechaInicio IS NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion <= @fechaFin)
        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion BETWEEN @fechaInicio AND @fechaFin)
    );
";

            var multi = await conexion.QueryMultipleAsync(query, new
            {
                searchTerm = string.IsNullOrWhiteSpace(searchTerm) ? null : searchTerm,
                fechaInicio,
                fechaFin,
                offset = (page - 1) * pageSize,
                pageSize
            });

            var registros = (await multi.ReadAsync<HistorialAsignacionDto>()).ToList();
            var total = await multi.ReadSingleAsync<int>();

            return new PagRespuestaDto<HistorialAsignacionDto>
            {
                Registros = registros,
                Total = total
            };
        }



        // ===========================
        // 📂 Repositorio
        // ===========================
        public async Task<IEnumerable<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosParaExportarREPO(
    string searchTerm,
    DateTime? fechaInicio,
    DateTime? fechaFin)
        {
            using var conexion = _context.CreateConnection();

            var query = @"
SELECT 
    h.id_historial       AS IdHistorial,
    h.id_asignacion_bien AS IdAsignacionBien,
    h.id_bienes          AS IdBienes,
    h.nombre_bien        AS NombreBien,
    h.id_empleado        AS IdEmpleado,
    h.nombre_empleado    AS NombreEmpleado,
    h.id_almacen         AS IdAlmacen,
    h.cantidad_entregada AS CantidadEntregada,
    h.fecha_asignacion   AS FechaAsignacion,
    h.fecha_devolucion   AS FechaDevolucion,
    h.observacion        AS Observacion,
    h.nombre_almacen     AS NombreAlmacen
FROM dbo.historialAsignacion h
INNER JOIN dbo.bienes b ON b.id_bienes = h.id_bienes
WHERE
    b.id_categoria = 2 -- ✅ Solo máquinas
    AND (
        @searchTerm IS NULL
        OR h.nombre_empleado LIKE '%' + @searchTerm + '%'
        OR h.nombre_bien LIKE '%' + @searchTerm + '%'
        OR h.nombre_almacen LIKE '%' + @searchTerm + '%'
    )
    AND (
        (@fechaInicio IS NULL AND @fechaFin IS NULL)
        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NULL AND h.fecha_asignacion >= @fechaInicio)
        OR (@fechaInicio IS NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion <= @fechaFin)
        OR (@fechaInicio IS NOT NULL AND @fechaFin IS NOT NULL AND h.fecha_asignacion BETWEEN @fechaInicio AND @fechaFin)
    )
ORDER BY h.id_historial DESC;
";

            var registros = await conexion.QueryAsync<HistorialAsignacionDto>(query, new
            {
                searchTerm = string.IsNullOrWhiteSpace(searchTerm) ? null : searchTerm,
                fechaInicio,
                fechaFin
            });

            return registros;
        }



        public async Task<IEnumerable<AlmacenDto>> GetListAlmacenREPO()
        {
            try
            {
                using var conexion = _context.CreateConnection();

                var query = @"
            SELECT 
                a.id_almacen       AS IdAlmacen,
                a.id_sede          AS IdSede,
                a.nombre           AS Nombre,
                a.ubicacion        AS Ubicacion,
                a.estado           AS Estado,

                s.nombre           AS NombreSede,
                s.id_tipo_sede     AS IdTipoSede,
                s.direccion        AS DireccionSede,
                s.fecha_apertura   AS FechaApertura,

                ts.nombre          AS NombreTipoSede

            FROM almacen a
            INNER JOIN sede s ON a.id_sede = s.id_sede
            INNER JOIN tiposede ts ON s.id_tipo_sede = ts.id_tipo_sede;
        ";

                var lista = await conexion.QueryAsync<AlmacenDto>(query);
                return lista.ToList();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener los almacenes: {ex.Message}");
                return new List<AlmacenDto>();
            }
        }
        public async Task<int> CreateAsignacionMaquinaREPO(CrearAsignarMaquinaDto dto, string user)
        {
            //falta insertar el usuario en algun historial de bienes

            var ahora = DateTime.Now;
            dto.Fecha_Asignacion = new DateTime(dto.Fecha_Asignacion.Year, dto.Fecha_Asignacion.Month, dto.Fecha_Asignacion.Day,
                                     ahora.Hour, ahora.Minute, ahora.Second);

            if (dto.Fecha_Devolucion.HasValue)
            {
                // Ajusta la fecha de devolución al final del día (23:59:59)
                dto.Fecha_Devolucion = dto.Fecha_Devolucion.Value.Date
                    .AddHours(23)
                    .AddMinutes(59)
                    .AddSeconds(59);
            }

            const string sql = @"
        INSERT INTO asignar_bien (
            id_bienes, 
            id_empleado,
            id_almacen,
            cantidad_entregada,
            fecha_asignacion,
            fecha_devolucion,
            observacion
        )
        VALUES (
            @Id_Bienes,
            @Id_Empleado,
            @Id_Almacen,
            1,
            @Fecha_Asignacion,
            @Fecha_Devolucion,
            @Observacion
        );
        SELECT CAST(SCOPE_IDENTITY() AS INT);";

            using var connection = _context.CreateConnection();

            var nuevoId = await connection.ExecuteScalarAsync<int>(sql, new
            {
                dto.Id_Bienes,
                dto.Id_Empleado,
                dto.Id_Almacen,
                dto.Fecha_Asignacion,
                dto.Fecha_Devolucion,
                dto.Observacion
            });


            return nuevoId;
        }



    }
}
