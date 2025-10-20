using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using System.Data;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class HistorialAsignacionRepository: IHistorialAsignacionRepository
    {
        private readonly DapperContext _context;
        public HistorialAsignacionRepository(DapperContext con)
        {
            _context = con;

        }

        public async Task<PagRespuestaDto<HistorialAsignacionDto>> GetHistorialAsignacionFiltradosPaginadosREPO(
            int page, int pageSize, string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            using var conexion = _context.CreateConnection();

            var query = @"
    -- 1️⃣ Consulta principal (solo registros de máquinas)
    SELECT 
        h.id_historial,
        h.id_asignacion_bien,
        h.id_bienes,
        h.nombre_bien,
        h.id_empleado,
        h.nombre_empleado,
        h.id_almacen,
        h.cantidad_entregada,
        h.fecha_asignacion,
        h.fecha_devolucion,
        h.observacion,
        h.nombre_almacen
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
    ORDER BY h.id_historial DESC
    OFFSET (@offset) ROWS FETCH NEXT (@pageSize) ROWS ONLY;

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
        h.id_historial,
        h.id_asignacion_bien,
        h.id_bienes,
        h.nombre_bien,
        h.id_empleado,
        h.nombre_empleado,
        h.id_almacen,
        h.cantidad_entregada,
        h.fecha_asignacion,
        h.fecha_devolucion,
        h.observacion,
        h.nombre_almacen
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







    }
}
