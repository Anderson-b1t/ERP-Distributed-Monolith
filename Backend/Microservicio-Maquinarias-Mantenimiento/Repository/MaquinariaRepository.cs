using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Models;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using Microsoft.Data.SqlClient;
using System;
using System.Data;


namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class MaquinariaRepository: IMaquinariaRepository
    {
        private readonly DapperContext _context;
        public MaquinariaRepository(DapperContext con) {
            _context = con;
        
        }
        public async Task<IEnumerable<MaquinariaDto>> ListadoMaquinaria()
        {
            try
            {
                var query = "SELECT * FROM bienes WHERE id_categoria = @CategoriaId ORDER BY id_bienes DESC";

                using var conexion = _context.CreateConnection();

                var parametros = new { CategoriaId = 2 };
                var bienes = await conexion.QueryAsync<Bienes>(query, parametros);

                var listaMaquinas = new List<MaquinariaDto>();

                foreach (var bien in bienes)
                {
                    var maquina = new MaquinariaDto
                    {
                        id_bienes = bien.id_bienes,
                        Nombre = bien.nombre,
                        Marca = bien.marca,
                        Codigo = bien.codigo,
                        Descripcion = bien.descripcion,
                        Imagen = bien.imagen,
                    };
                    listaMaquinas.Add(maquina);
                }

                return listaMaquinas;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener maquinarias: {ex.Message}");
                return new List<MaquinariaDto>();
            }
        }




        public async Task<PaginacionRespuesta<MaquinariaDto>> ListadoMaquinariaAsync(
            int page, int pageSize, string searchTerm)
        {
            try
            {
                using var conexion = _context.CreateConnection();

                var parametros = new
                {
                    CategoriaId = 2,
                    SearchTerm = $"%{searchTerm}%",
                    Offset = (page - 1) * pageSize,
                    PageSize = pageSize
                };

                // 🧩 SQL con LEFT JOIN a asignar_bien
                var sql = @"
            -- 🔹 Total filtrado
            SELECT COUNT(*)
            FROM bienes b
            WHERE b.id_categoria = @CategoriaId
              AND (@SearchTerm = '%%'
                   OR b.nombre LIKE @SearchTerm
                   OR b.codigo LIKE @SearchTerm);

            -- 🔹 Página de resultados con verificación de asignación
            SELECT 
                b.id_bienes,
                b.nombre,
                b.marca,
                b.codigo,
                b.descripcion,
                b.imagen,
                CASE 
                    WHEN ab.id_bienes IS NOT NULL THEN 1 
                    ELSE 0 
                END AS EstaAsignado
            FROM bienes b
            LEFT JOIN asignar_bien ab ON b.id_bienes = ab.id_bienes
            WHERE b.id_categoria = @CategoriaId
              AND (@SearchTerm = '%%'
                   OR b.nombre LIKE @SearchTerm
                   OR b.codigo LIKE @SearchTerm)
            GROUP BY 
                b.id_bienes, b.nombre, b.marca, b.codigo, 
                b.descripcion, b.imagen, ab.id_bienes
            ORDER BY b.id_bienes DESC
            OFFSET @Offset ROWS FETCH NEXT @PageSize ROWS ONLY;
        ";

                using var multi = await conexion.QueryMultipleAsync(sql, parametros);

                var total = await multi.ReadFirstAsync<int>();
                var registros = (await multi.ReadAsync<MaquinariaDto>()).ToList();

                return new PaginacionRespuesta<MaquinariaDto>
                {
                    Registros = registros,
                    Total = total
                };
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener maquinarias: {ex.Message}");
                return new PaginacionRespuesta<MaquinariaDto>
                {
                    Registros = new List<MaquinariaDto>(),
                    Total = 0
                };
            }
        }



        public async Task<int> CreateNuevaMaquinaria(RegistroMaquinariaDto dto, string user)
        {
          
            using var connection = _context.CreateConnection();
            // 🕒 Si la fecha no tiene hora (00:00:00), la ajustamos a la hora actual del servidor
          
                var ahora = DateTime.Now;
                dto.Fecha = new DateTime(dto.Fecha.Year, dto.Fecha.Month, dto.Fecha.Day,
                                         ahora.Hour, ahora.Minute, ahora.Second);
          

            var parameters = new
            {
                dto.Nombre,
                dto.Marca,
                dto.Codigo,
                dto.Descripcion,
                dto.Imagen,
                dto.IdAlmacen,
                dto.PrecioUnitario,
                dto.Observacion,
                dto.Fecha, //ojo 
                Usuario = user
            };

            return await connection.ExecuteScalarAsync<int>(
                "sp_RegistroMaquina",
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        public async Task<RegistroMaquinariaDto?> GetMaquinariaByIdREPO(int id)
        {
            const string query = @"
        SELECT 
            b.id_bienes,
            b.nombre AS Nombre,
            b.marca AS Marca,
            b.codigo AS Codigo,
            b.descripcion AS Descripcion,
            b.imagen AS Imagen,
            s.id_almacen AS IdAlmacen,
            s.precio_unitario AS PrecioUnitario,
            s.observacion AS Observacion,
            s.fecha AS Fecha
        FROM bienes b
        INNER JOIN stock s ON b.id_bienes = s.id_bienes
        WHERE b.id_bienes = @Id AND b.id_categoria = @CategoriaId;
    ";

            using var connection = _context.CreateConnection();

            var parametros = new { Id = id, CategoriaId = 2 };

            var result = await connection.QueryFirstOrDefaultAsync<RegistroMaquinariaDto>(query, parametros);

            if (result == null)
                return null;

            // Aseguramos valores por defecto si algo viene nulo o vacío
            result.Fecha = result.Fecha == default ? DateTime.Now : result.Fecha;
            result.PrecioUnitario = result.PrecioUnitario == 0 ? 0 : result.PrecioUnitario;

            return result;
        }



        public async Task<bool> UpdateMaquinariaREPO(int id, RegistroMaquinariaDto dto,string user)
        {
            using var connection = _context.CreateConnection();

            // 🕒 Si la fecha no tiene hora (00:00:00), la ajustamos a la hora actual del servidor

            var ahora = DateTime.Now;
            dto.Fecha = new DateTime(dto.Fecha.Year, dto.Fecha.Month, dto.Fecha.Day,
                                     ahora.Hour, ahora.Minute, ahora.Second);

            var parametros = new DynamicParameters();
            parametros.Add("@IdBien", id);
            parametros.Add("@Nombre", dto.Nombre);
            parametros.Add("@Marca", dto.Marca);
            parametros.Add("@Codigo", dto.Codigo);
            parametros.Add("@Descripcion", dto.Descripcion);
            parametros.Add("@Imagen", dto.Imagen);
            parametros.Add("@IdAlmacen", dto.IdAlmacen);
            parametros.Add("@PrecioUnitario", dto.PrecioUnitario);
            parametros.Add("@Observacion", dto.Observacion);
            parametros.Add("@Fecha", dto.Fecha);
            parametros.Add("@Usuario", user);

            try
            {
                var resultado = await connection.QueryFirstOrDefaultAsync<string>(
                    "sp_ActualizarMaquina",
                    parametros,
                    commandType: CommandType.StoredProcedure
                );

                // Si el SP devuelve un mensaje de éxito, confirmamos
                return resultado != null && resultado.Contains("completada", StringComparison.OrdinalIgnoreCase);
            }
            catch (SqlException ex)
            {
                // Aquí puedes registrar el error en logs si tienes ILogger
                throw new Exception($"Error al actualizar maquinaria: {ex.Message}", ex);
            }
        


        }
        public async Task<bool> DeleteMaquinariaREPO(int id,string usuario)
        { 
            using var conn = _context.CreateConnection();

            var parameters = new DynamicParameters();
            parameters.Add("Ids", id.ToString()); // enviamos un solo ID como string
            parameters.Add("Usuario", usuario);
            parameters.Add("ReturnVal", dbType: DbType.Int32, direction: ParameterDirection.ReturnValue);

            await conn.ExecuteAsync(
                "sp_EliminarBienesConHistorial",
                parameters,
                commandType: CommandType.StoredProcedure
            );
            //FALTA ELIMINAMOS TAMBIEN EL ARCHIVO DE LA LISTA DE IMAGENES
            var result = parameters.Get<int>("ReturnVal");
            return result == 1;
        }

   
      




    }
}
