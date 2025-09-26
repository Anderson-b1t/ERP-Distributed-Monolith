namespace Microservicio_Inventarios_Bienes.Repository
{
    using Dapper;
    using Microservicio_Inventarios_Bienes.Data;
    using Microservicio_Inventarios_Bienes.Dtos;

    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using Microsoft.Data.SqlClient;
    using System.Data;

    public class AsignarBienRepository : IAsignarBienRepository
    {
        private readonly DapperContext _context;
        public AsignarBienRepository(DapperContext context) => _context = context;

        public async Task<IEnumerable<AsignarBienDto>> GetAllAsync()
        {
            var query = @"
        SELECT 
            ab.id_asignacion_bien AS IdAsignacionBien,
            ab.id_bienes AS IdBienes,
            ab.id_empleado AS IdEmpleado,
            ab.id_almacen AS IdAlmacen,
            ab.cantidad_entregada AS CantidadEntregada,
            ab.fecha_asignacion AS FechaAsignacion,
            ab.fecha_devolucion AS FechaDevolucion,
            ab.observacion AS Observacion,  

            b.nombre AS NombreBien,
            e.dni AS DniEmpleado,
            (e.nombres + ' ' + e.apellidos) AS NombreEmpleado,
            al.nombre AS NombreAlmacen

        FROM asignar_bien ab
        INNER JOIN bienes b ON ab.id_bienes = b.id_bienes
        INNER JOIN empleados e ON ab.id_empleado = e.id_empleado
        INNER JOIN almacen al ON ab.id_almacen = al.id_almacen;
    ";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<AsignarBienDto>(query);
        }

        public async Task<AsignarBienDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM asignar_bien WHERE id_asignacion_bien=@Id";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<AsignarBienDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateAsignarBienDto dto, string usuario)
        {
            using var connection = _context.CreateConnection();

            // 🔹 Sobrescribir la fecha de asignación con la hora exacta del servidor
            var fechaAsignacion = DateTime.Now;

            var parameters = new
            {
                dto.IdBienes,
                IdEmpleadoAsignado = dto.IdEmpleado, // empleado al que se asigna
                dto.IdAlmacen,
                dto.CantidadEntregada,
                FechaAsignacion = fechaAsignacion,   // 👈 aquí ya con fecha y hora
                dto.FechaDevolucion,
                Usuario = usuario // <- quien hace la operación
            };

            return await connection.ExecuteScalarAsync<int>(
                "sp_AsignarBienSede",
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }




        public async Task<int> CreateAsyncCampamento(CreateAsignarBienDto dto, string usuario, int idalmacen)
        {
            using var connection = _context.CreateConnection();

            var fechaAsignacion = DateTime.Now;

            var parameters = new
            {
                dto.IdBienes,
                IdEmpleadoAsignado = dto.IdEmpleado,
                IdAlmacen = idalmacen,
                dto.CantidadEntregada,
                FechaAsignacion = fechaAsignacion,
                dto.FechaDevolucion,
                dto.Observacion,      
                Usuario = usuario
            };

            return await connection.ExecuteScalarAsync<int>(
                "sp_AsignarBienCampamento",
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }




        public async Task<bool> UpdateAsync(int id, UpdateAsignarBienDto dto, string usuario)
        {
            using var connection = _context.CreateConnection();

            // Mapear parámetros del SP
            var parameters = new
            {
                IdAsignacionBien = id,
                IdEmpleado = dto.IdEmpleado,
                IdAlmacen = dto.IdAlmacen,
                CantidadEntregada = dto.CantidadEntregada,
                FechaAsignacion = dto.FechaAsignacion,
                FechaDevolucion = dto.FechaDevolucion,
                Usuario = usuario
            };

            // Ejecutar el SP
            var result = await connection.ExecuteScalarAsync<int>(
                "sp_UpdateAsignarBien",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            // Devuelve true si el SP devolvió 1 (actualización exitosa)
            return result == 1;
        }


        public async Task<bool> DeleteAsync(int id, string usuario)
        {
            using var connection = _context.CreateConnection();

            var parameters = new
            {
                IdAsignacionBien = id,
                Usuario = usuario
            };

            // Ejecutamos el SP
            var result = await connection.ExecuteScalarAsync<int>(
                "sp_DeleteAsignarBien",
                parameters,
                commandType: CommandType.StoredProcedure
            );

            // El SP devuelve 1 si fue exitoso
            return result == 1;
        }


        public async Task<bool> AsignarBienesAAlmacenAsync(
       int idBien,
       int idAlmacenOrigen,
       int idAlmacenDestino,
       int cantidad,
       string usuario,
       int idEmpleado,
       int idArea,
       string? observacion = null 
   )
        {
            using var connection = _context.CreateConnection();

            var parameters = new DynamicParameters();
            parameters.Add("@IdBien", idBien);
            parameters.Add("@IdAlmacenOrigen", idAlmacenOrigen);
            parameters.Add("@IdAlmacenDestino", idAlmacenDestino);
            parameters.Add("@Cantidad", cantidad);
            parameters.Add("@Usuario", usuario);
            parameters.Add("@IdEmpleado", idEmpleado);
            parameters.Add("@IdArea", idArea);
            parameters.Add("@Observacion", observacion); // 🔹 enviar al SP

            try
            {
                await connection.ExecuteAsync(
                    "sp_AsignarBienesAAlmacen",
                    parameters,
                    commandType: CommandType.StoredProcedure
                );
                return true;
            }
            catch (SqlException ex)
            {
                throw new InvalidOperationException(ex.Message, ex);
            }
        }



        public async Task<bool> TransferirBienesEnBloqueAsync(
        TransferirBienesDto dto,
        string usuario,
        int idEmpleado,
        int idArea)
        {
            using var connection = _context.CreateConnection();

            // Crear DataTable para enviar al SP como TVP
            var table = new DataTable();
            table.Columns.Add("IdBien", typeof(int));
            table.Columns.Add("Cantidad", typeof(int));

            foreach (var bien in dto.Bienes)
            {
                table.Rows.Add(bien.IdBien, bien.Cantidad);
            }

            // Parámetros para el SP
            var parameters = new DynamicParameters();
            parameters.Add("@IdAlmacenOrigen", dto.IdAlmacenOrigen);
            parameters.Add("@IdAlmacenDestino", dto.IdAlmacenDestino);
            parameters.Add("@Usuario", usuario);
            parameters.Add("@IdEmpleado", idEmpleado, DbType.Int32, ParameterDirection.Input);
            parameters.Add("@IdArea", idArea, DbType.Int32, ParameterDirection.Input);
            parameters.Add("@Bienes", table.AsTableValuedParameter("BienCantidadType"));

            try
            {
                await connection.ExecuteAsync(
                    "sp_AsignarBienesAAlmacenBloque",
                    parameters,
                    commandType: CommandType.StoredProcedure
                );
                return true;
            }
            catch (SqlException ex)
            {
                // Aquí puedes loguear el error o devolver un mensaje más amigable
                throw new InvalidOperationException($"Error al transferir bienes: {ex.Message}", ex);
            }
        }


        public async Task<PagedResponse<AsignarBienDto>> GetPagedAsync(
      string? search,
      DateTime? fechaInicio,
      DateTime? fechaFin,
      int page,
      int pageSize)
        {
            using var connection = _context.CreateConnection();

            var query = @"
        SELECT 
            ab.id_asignacion_bien AS IdAsignacionBien,
            ab.id_bienes AS IdBienes,
            ab.id_empleado AS IdEmpleado,
            ab.id_almacen AS IdAlmacen,
            ab.cantidad_entregada AS CantidadEntregada,
            ab.fecha_asignacion AS FechaAsignacion,
            ab.fecha_devolucion AS FechaDevolucion,

            b.nombre AS NombreBien,
            e.dni AS DniEmpleado,
            (e.nombres + ' ' + e.apellidos) AS NombreEmpleado,
            al.nombre AS NombreAlmacen

        FROM asignar_bien ab
        INNER JOIN bienes b ON ab.id_bienes = b.id_bienes
        INNER JOIN empleados e ON ab.id_empleado = e.id_empleado
        INNER JOIN almacen al ON ab.id_almacen = al.id_almacen
        WHERE (@Search IS NULL 
                OR b.nombre LIKE '%' + @Search + '%' 
                OR e.dni LIKE '%' + @Search + '%' 
                OR e.nombres LIKE '%' + @Search + '%' 
                OR e.apellidos LIKE '%' + @Search + '%')
          AND (@FechaInicio IS NULL OR ab.fecha_asignacion >= @FechaInicio)
          AND (@FechaFin IS NULL OR ab.fecha_asignacion <= @FechaFin)
        ORDER BY ab.fecha_asignacion DESC
        OFFSET (@Page - 1) * @PageSize ROWS
        FETCH NEXT @PageSize ROWS ONLY;

        SELECT COUNT(*)
        FROM asignar_bien ab
        INNER JOIN bienes b ON ab.id_bienes = b.id_bienes
        INNER JOIN empleados e ON ab.id_empleado = e.id_empleado
        INNER JOIN almacen al ON ab.id_almacen = al.id_almacen
        WHERE (@Search IS NULL 
                OR b.nombre LIKE '%' + @Search + '%' 
                OR e.dni LIKE '%' + @Search + '%' 
                OR e.nombres LIKE '%' + @Search + '%' 
                OR e.apellidos LIKE '%' + @Search + '%')
          AND (@FechaInicio IS NULL OR ab.fecha_asignacion >= @FechaInicio)
          AND (@FechaFin IS NULL OR ab.fecha_asignacion <= @FechaFin);
    ";

            using var multi = await connection.QueryMultipleAsync(query, new
            {
                Search = search,
                FechaInicio = fechaInicio,
                FechaFin = fechaFin,
                Page = page,
                PageSize = pageSize
            });

            var items = await multi.ReadAsync<AsignarBienDto>();
            var total = await multi.ReadSingleAsync<int>();

            return new PagedResponse<AsignarBienDto>
            {
                Data = items,
                Total = total
            };
        }



 

        public async Task<(List<AsignarBienDto> registros, int total)> GetAsignacionesPaginadasAsync(
            int page,
            int pageSize,
            int? idAlmacen,
            string? searchTerm = "",
            DateTime? fechaInicio = null,
            DateTime? fechaFin = null
        )
        {
            using var connection = _context.CreateConnection();

            var parameters = new DynamicParameters();
            parameters.Add("@IdAlmacen", idAlmacen, DbType.Int32); // NULL = todos los almacenes
            parameters.Add("@Page", page, DbType.Int32);
            parameters.Add("@PageSize", pageSize, DbType.Int32);
            parameters.Add("@SearchTerm", string.IsNullOrEmpty(searchTerm) ? null : searchTerm, DbType.String);
            parameters.Add("@FechaInicio", fechaInicio, DbType.Date);
            parameters.Add("@FechaFin", fechaFin, DbType.Date);

            // Ejecutar SP
            var registros = (await connection.QueryAsync<AsignarBienDto>(
                "sp_GetAsignacionesPaginadas",
                parameters,
                commandType: CommandType.StoredProcedure
            )).ToList();

            // Total de registros para paginación
            int total = registros.Any() ? registros.First().TotalCount : 0;

            return (registros, total);
        }





    }

}
