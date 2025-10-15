using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Models;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using System.Data;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class CombustibleRepository:ICombustibleRepository
    {
        private readonly DapperContext _context;
        public CombustibleRepository(DapperContext con)
        {
            _context = con;

        }
        public async Task<IEnumerable<CombustibleDto>> ListadoCombustibleREPO()
        {

            try
            {
                using var conexion = _context.CreateConnection();
                var query = @"SELECT 
                                    b.id_bienes AS IdCombustible,
                                    b.nombre,
                                    b.marca,
                                    b.codigo,
                                    b.unidad,
                                    b.descripcion,
                                    b.imagen,
                                    COALESCE(SUM(s.cantidad), 0) AS Cantidad
                                FROM bienes b
                                LEFT JOIN stock s ON b.id_bienes = s.id_bienes
                                WHERE b.id_categoria = @CategoriaId
                                GROUP BY 
                                    b.id_bienes, b.nombre, b.marca, b.codigo, 
                                    b.unidad, b.descripcion, b.imagen";

                var listaCombustibles = await conexion.QueryAsync<CombustibleDto>(query, new { CategoriaId = 41 });
                return listaCombustibles.ToList();

            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener combustibles: {ex.Message}");
                return new List<CombustibleDto>();
            }
        }

        public async Task<int> CreateNewRegConCombustible(RegConCombustibleDto dto, string user)
        {

            using var connection = _context.CreateConnection();

            var parameters = new
            {
                id_maquina = dto.id_maquina,
                id_combustible = dto.id_combustible,
                CantidadAsignada = dto.cantidadAsignada,
                Fecha = dto.fecha,
                Ruta = dto.ruta,
                Observaciones = dto.observaciones
            };

            int nuevoId = await connection.ExecuteScalarAsync<int>(
                "sp_InsertarConsumoCombustible",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return nuevoId;

        }

        public async Task<PagRespuestaDto<ConCombustibleDto>> ListPagConCombustible(
     int page,
     int pageSize,
     string searchTerm,
     DateTime? fechaInicio,
     DateTime? fechaFin)
        {
            using var conexion = _context.CreateConnection();

            var query = @"
    -- 1️⃣ Consulta principal optimizada sin JOINs ni búsqueda por ruta/observaciones
    SELECT 
        c.IdConCombustible,
        c.id_maquina,
        c.NombreMaquina,
        ISNULL(c.id_asignacion_bien, 0) AS id_asignacion_bien,
        c.id_combustible,
        c.NombreCombustible,
        c.Unidad,
        c.CantidadAsignada,
        c.Fecha,
        c.Ruta,
        c.Observaciones
    FROM dbo.ConsumoCombustible c
    WHERE
        (
            @searchTerm IS NULL 
            OR c.NombreMaquina LIKE '%' + @searchTerm + '%'
            OR c.NombreCombustible LIKE '%' + @searchTerm + '%'
        )
        AND (
            (@fechaInicio IS NULL AND @fechaFin IS NULL)
            OR (@fechaInicio IS NOT NULL AND @fechaFin IS NULL AND c.Fecha >= @fechaInicio)
            OR (@fechaInicio IS NULL AND @fechaFin IS NOT NULL AND c.Fecha <= @fechaFin)
            OR (@fechaInicio IS NOT NULL AND @fechaFin IS NOT NULL AND c.Fecha BETWEEN @fechaInicio AND @fechaFin)
        )
    ORDER BY c.IdConCombustible DESC
    OFFSET (@offset) ROWS FETCH NEXT (@pageSize) ROWS ONLY;

    -- 2️⃣ Contar total de registros (sin paginar)
    SELECT COUNT(*)
    FROM dbo.ConsumoCombustible c
    WHERE
        (
            @searchTerm IS NULL 
            OR c.NombreMaquina LIKE '%' + @searchTerm + '%'
            OR c.NombreCombustible LIKE '%' + @searchTerm + '%'
        )
        AND (
            (@fechaInicio IS NULL AND @fechaFin IS NULL)
            OR (@fechaInicio IS NOT NULL AND @fechaFin IS NULL AND c.Fecha >= @fechaInicio)
            OR (@fechaInicio IS NULL AND @fechaFin IS NOT NULL AND c.Fecha <= @fechaFin)
            OR (@fechaInicio IS NOT NULL AND @fechaFin IS NOT NULL AND c.Fecha BETWEEN @fechaInicio AND @fechaFin)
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

            var registros = (await multi.ReadAsync<ConCombustibleDto>()).ToList();
            var total = await multi.ReadSingleAsync<int>();

            return new PagRespuestaDto<ConCombustibleDto>
            {
                Registros = registros,
                Total = total
            };
        }



        //    public async Task<PagRespuestaDto<ConCombustibleDto>> ListPagConCombustible2(
        //        int page, int pageSize, string searchTerm, DateTime? fechaInicio , DateTime? fechaFin)
        //    {
        //        using var conexion = _context.CreateConnection();

        //        var query = @"
        //-- 1. Obtener los registros paginados
        //SELECT 
        //    c.IdConCombustible,
        //    c.id_maquina,
        //    c.id_asignacion_bien,
        //    c.id_combustible,
        //    c.CantidadAsignada,
        //    CONVERT(varchar(10), c.Fecha, 105) AS Fecha, -- formato YYYY-MM-DD
        //    c.Ruta,
        //    c.Observaciones
        //FROM dbo.ConsumoCombustible c
        //WHERE (@searchTerm IS NULL OR 
        //       c.Ruta LIKE '%' + @searchTerm + '%' OR
        //       c.Observaciones LIKE '%' + @searchTerm + '%' OR
        //       CAST(c.id_combustible AS NVARCHAR) LIKE '%' + @searchTerm + '%')
        //ORDER BY c.Fecha DESC
        //OFFSET (@offset) ROWS
        //FETCH NEXT (@pageSize) ROWS ONLY;

        //-- 2. Contar total de registros
        //SELECT COUNT(*) 
        //FROM dbo.ConsumoCombustible c
        //WHERE (@searchTerm IS NULL OR 
        //       c.Ruta LIKE '%' + @searchTerm + '%' OR
        //       c.Observaciones LIKE '%' + @searchTerm + '%' OR
        //       CAST(c.id_combustible AS NVARCHAR) LIKE '%' + @searchTerm + '%');
        //";

        //        var multi = await conexion.QueryMultipleAsync(query, new
        //        {
        //            searchTerm = string.IsNullOrWhiteSpace(searchTerm) ? null : searchTerm,
        //            offset = (page - 1) * pageSize,
        //            pageSize
        //        });

        //        var registros = (await multi.ReadAsync<ConCombustibleDto>()).ToList();
        //        var total = await multi.ReadSingleAsync<int>();

        //        return new PagRespuestaDto<ConCombustibleDto>
        //        {
        //            Registros = registros,
        //            Total = total
        //        };
        //    }



        public async Task<IEnumerable<ConCombustibleDto>> GetConCombustibleFiltradosParaExportarREPO(
            string searchTerm,
            DateTime? fechaInicio,
            DateTime? fechaFin)
        {
            using var conexion = _context.CreateConnection();

            var query = @"
        SELECT 
            c.IdConCombustible,
            c.id_maquina,
            c.NombreMaquina,
            ISNULL(c.id_asignacion_bien, 0) AS id_asignacion_bien,
            c.id_combustible,
            c.NombreCombustible,
            c.Unidad,
            c.CantidadAsignada,
            c.Fecha,
            c.Ruta,
            c.Observaciones
        FROM dbo.ConsumoCombustible c
        WHERE
            (
                @searchTerm IS NULL 
                OR c.NombreMaquina LIKE '%' + @searchTerm + '%'
                OR c.NombreCombustible LIKE '%' + @searchTerm + '%'
            )
            AND (
                (@fechaInicio IS NULL AND @fechaFin IS NULL)
                OR (@fechaInicio IS NOT NULL AND @fechaFin IS NULL AND c.Fecha >= @fechaInicio)
                OR (@fechaInicio IS NULL AND @fechaFin IS NOT NULL AND c.Fecha <= @fechaFin)
                OR (@fechaInicio IS NOT NULL AND @fechaFin IS NOT NULL AND c.Fecha BETWEEN @fechaInicio AND @fechaFin)
            )
        ORDER BY c.IdConCombustible DESC;";

            var registros = await conexion.QueryAsync<ConCombustibleDto>(query, new
            {
                searchTerm = string.IsNullOrWhiteSpace(searchTerm) ? null : searchTerm,
                fechaInicio,
                fechaFin
            });

            return registros;
        }



    }
}
