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


    }
}
