using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Models;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class RepuestoInsumoRepository: IRepuestoInsumoRepository
    {
        private readonly DapperContext _context;
        public RepuestoInsumoRepository(DapperContext con)
        {
            _context = con;

        }
 
        public async Task<PagRespuestaDto<RepuestoInsumoDto>> ListFiltroPaginacionREPO(
        int page, int pageSize, string searchTerm)
        {
            using var conexion = _context.CreateConnection();

            var query = @"
        SELECT 
            b.id_bienes AS IdRepuestoInsumo,
            b.nombre,
            b.marca,
            b.codigo,
            b.unidad,
            b.descripcion,
            b.imagen,
            COALESCE(SUM(s.cantidad), 0) AS Cantidad
        FROM bienes b
        LEFT JOIN stock s ON b.id_bienes = s.id_bienes
        WHERE b.id_categoria IN (15,38)
          AND (@searchTerm IS NULL OR (
                b.nombre LIKE '%' + @searchTerm + '%' OR 
                b.codigo LIKE '%' + @searchTerm + '%'))
        GROUP BY b.id_bienes, b.nombre, b.marca, b.codigo, b.unidad, b.descripcion, b.imagen
        ORDER BY b.nombre
        OFFSET (@offset) ROWS
        FETCH NEXT (@pageSize) ROWS ONLY;

        SELECT COUNT(*) 
        FROM bienes b
        WHERE b.id_categoria IN (15,38)
          AND (@searchTerm IS NULL OR (
                b.nombre LIKE '%' + @searchTerm + '%' OR 
                b.codigo LIKE '%' + @searchTerm + '%'));
    ";

            var multi = await conexion.QueryMultipleAsync(query, new
            {
                searchTerm,
                offset = (page - 1) * pageSize,
                pageSize
            });

            var registros = (await multi.ReadAsync<RepuestoInsumoDto>()).ToList();
            var total = await multi.ReadSingleAsync<int>();

            return new PagRespuestaDto<RepuestoInsumoDto>
            {
                Registros = registros,
                Total = total
            };
        }

        public async Task<IEnumerable<RepuestoInsumoDto>> SoloListadoRepuestosInsumos()
        {
            try
            {
                using var conexion = _context.CreateConnection();

                var query = @"
            SELECT 
                b.id_bienes AS IdRepuestoInsumo,
                b.nombre AS Nombre,
                b.marca AS Marca,
                b.codigo AS Codigo,
                b.unidad AS Unidad,
                b.descripcion AS Descripcion,
                b.imagen AS Imagen,
                COALESCE(SUM(s.cantidad), 0) AS Cantidad
            FROM bienes b
            LEFT JOIN stock s ON b.id_bienes = s.id_bienes
            WHERE b.id_categoria IN (15, 38)
            GROUP BY 
                b.id_bienes, b.nombre, b.marca, b.codigo, 
                b.unidad, b.descripcion, b.imagen;";

                var lista = await conexion.QueryAsync<RepuestoInsumoDto>(query);
                return lista.ToList();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener repuestos/insumos: {ex.Message}");
                return new List<RepuestoInsumoDto>();
            }
        }



    }
}
