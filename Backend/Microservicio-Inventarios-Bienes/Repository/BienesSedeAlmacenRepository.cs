using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microsoft.Data.SqlClient;
using System.Collections.Generic;
using System.Data;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class BienesSedeAlmacenRepository: IBienesSedeAlmacenRepository
    {
        private readonly DapperContext _context;

        public BienesSedeAlmacenRepository(DapperContext context)
        {
            _context = context;
        }

        // Obtener todos los bienes asignados a almacenes
        public async Task<IEnumerable<BienesSedeAlmacenDto>> GetAllAsync()
        {
            var sql = @"SELECT 
                            id_bsa AS IdBsa,
                            id_bienes AS IdBienes,
                            id_almacen AS IdAlmacen,
                            cantidad AS Cantidad,
                            fecha_asignacion AS FechaAsignacion,
                            estado AS Estado,
                            observacion AS Observacion,
                            observacion_recepcion AS ObservacionRecepcion
                        FROM BienesSedeAlmacen";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<BienesSedeAlmacenDto>(sql);
        }

        // Obtener por ID
        public async Task<BienesSedeAlmacenDto?> GetByIdAsync(int idBsa)
        {
            var sql = @"SELECT 
                            id_bsa AS IdBsa,
                            id_bienes AS IdBienes,
                            id_almacen AS IdAlmacen,
                            cantidad AS Cantidad,
                            fecha_asignacion AS FechaAsignacion,
                            estado AS Estado,
                            observacion AS Observacion,
                            observacion_recepcion AS ObservacionRecepcion
                        FROM BienesSedeAlmacen
                        WHERE id_bsa = @IdBsa";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<BienesSedeAlmacenDto>(sql, new { IdBsa = idBsa });
        }

        // Crear registro
        public async Task<int> CreateAsync(CreateBienesSedeAlmacenDto dto)
        {
            var sql = @"
                INSERT INTO BienesSedeAlmacen (id_bienes, id_almacen, cantidad, fecha_asignacion, estado,observacion,observacion_recepcion)
                VALUES (@IdBienes, @IdAlmacen, @Cantidad, COALESCE(@FechaAsignacion, GETDATE()), @Estado,@Observacion,@ObservacionRecepcion);
                SELECT CAST(SCOPE_IDENTITY() AS INT);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        // Actualizar registro
        public async Task<bool> UpdateAsync(UpdateBienesSedeAlmacenDto dto, string usuario)
        {
            using var connection = _context.CreateConnection();

            var parameters = new
            {
                IdBsa = dto.IdBsa,
                IdBienes = dto.IdBienes,
                IdAlmacen = dto.IdAlmacen,
                Cantidad = dto.Cantidad,
                FechaAsignacion = dto.FechaAsignacion,
                Estado = dto.Estado,
                Usuario = usuario // 👈 capturado en el controlador
            };

            var result = await connection.ExecuteScalarAsync<int>(
                "sp_UpdateBienesSedeAlmacen", // tu SP que maneja stock + historial
                parameters,
                commandType: CommandType.StoredProcedure
            );

            return result == 1;
        }


       
        public async Task<bool> DeleteAsync(int idBsa, string usuario)
        {
            using var connection = _context.CreateConnection();

            var parameters = new DynamicParameters();
            parameters.Add("@IdBsa", idBsa);
            parameters.Add("@Usuario", usuario);

            try
            {
                var result = await connection.QueryFirstOrDefaultAsync<int>(
                    "sp_DeleteBienesSedeAlmacen",
                    parameters,
                    commandType: CommandType.StoredProcedure
                );

                return result == 1; // devuelve true si todo fue correcto
            }
            catch (SqlException ex)
            {
                throw new InvalidOperationException(ex.Message, ex);
            }
        }



        // Obtener bienes por almacen
        public async Task<IEnumerable<BienesSedeAlmacenDto>> GetByAlmacenAsync(int idAlmacen)
        {
            var sql = @"SELECT 
                            id_bsa AS IdBsa,
                            id_bienes AS IdBienes,
                            id_almacen AS IdAlmacen,
                            cantidad AS Cantidad,
                            fecha_asignacion AS FechaAsignacion,
                            estado AS Estado,
                            observacion AS Observacion,
                            observacion_recepcion AS ObservacionRecepcion

                        FROM BienesSedeAlmacen
                        WHERE id_almacen = @IdAlmacen";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<BienesSedeAlmacenDto>(sql, new { IdAlmacen = idAlmacen });
        }



        public async Task<PagedResult<BienesSedeAlmacenDto>> GetPagedAsync(
       string? searchTerm, int? idAlmacen, DateTime? fechaInicio, DateTime? fechaFin, int page, int pageSize)
        {
            using var connection = _context.CreateConnection();

            using var multi = await connection.QueryMultipleAsync(
                "sp_GetBienesSedeAlmacenPaged",
                new
                {
                    SearchTerm = searchTerm,
                    IdAlmacen = idAlmacen,
                    FechaInicio = fechaInicio,
                    FechaFin = fechaFin,
                    Page = page,
                    PageSize = pageSize
                },
                commandType: System.Data.CommandType.StoredProcedure
            );

            var items = await multi.ReadAsync<BienesSedeAlmacenDto>();
            var totalCount = await multi.ReadFirstAsync<int>();

            return new PagedResult<BienesSedeAlmacenDto>
            {
                Items = items,
                TotalCount = totalCount
            };
        }




        public async Task<PagedResult<BienesSedeAlmacenDto>> GetPagedConfirmadosAsync(
     string? searchTerm, int? idAlmacen, DateTime? fechaInicio, DateTime? fechaFin, int page, int pageSize)
        {
            using var connection = _context.CreateConnection();

            using var multi = await connection.QueryMultipleAsync(
                "sp_GetBienesSedeAlmacenConfirmadosPaged",
                new
                {
                    SearchTerm = searchTerm,
                    IdAlmacen = idAlmacen,
                    FechaInicio = fechaInicio,
                    FechaFin = fechaFin,
                    Page = page,
                    PageSize = pageSize
                },
                commandType: System.Data.CommandType.StoredProcedure
            );

            var items = await multi.ReadAsync<BienesSedeAlmacenDto>();
            var totalCount = await multi.ReadFirstAsync<int>();

            return new PagedResult<BienesSedeAlmacenDto>
            {
                Items = items,
                TotalCount = totalCount
            };
        }

    }


}
