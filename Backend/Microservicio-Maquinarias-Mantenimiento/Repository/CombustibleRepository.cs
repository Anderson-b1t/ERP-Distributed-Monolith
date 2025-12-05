using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Models;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using Microsoft.Data.SqlClient;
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


        public async Task<int> CreateNuevoCombustible(RegistroCombustibleDto dto, string user)
        {
            try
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
                dto.Cantidad,
                dto.Unidad,
                dto.PrecioUnitario,
                dto.Observacion,
                dto.Fecha, 
                Usuario = user,               
                IdCategoria=41
            };

            return await connection.ExecuteScalarAsync<int>(
                "sp_RegistrarBienV2",//aqui tambien
                parameters,
                commandType: CommandType.StoredProcedure
            );
            }
            catch (Exception ex)
            {
                throw new Exception($"Error al registrar combustible: {ex.Message}", ex);
            }
        }

        public async Task<RegistroCombustibleDto?> GetCombustibleByIdREPO(int id)
        {
            const string query = @"
        SELECT 
            b.id_bienes,
            b.nombre AS Nombre,
            b.marca AS Marca,
            b.codigo AS Codigo,
            b.unidad AS Unidad,
            b.descripcion AS Descripcion,
            b.imagen AS Imagen,
            s.id_almacen AS IdAlmacen,
            s.cantidad AS Cantidad,
            s.precio_unitario AS PrecioUnitario,
            s.observacion AS Observacion,
            s.fecha AS Fecha
        FROM bienes b
        INNER JOIN stock s ON b.id_bienes = s.id_bienes
        WHERE b.id_bienes = @Id AND b.id_categoria = @CategoriaId;
    ";

            using var connection = _context.CreateConnection();

            var parametros = new { Id = id, CategoriaId = 41 };

            var result = await connection.QueryFirstOrDefaultAsync<RegistroCombustibleDto>(query, parametros);

            if (result == null)
                return null;

            result.Fecha = result.Fecha == default ? DateTime.Now : result.Fecha;

            return result;
        }




        public async Task<bool> UpdateCombustibleREPO(int id, RegistroCombustibleDto dto, string user)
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
            parametros.Add("@Cantidad", dto.Cantidad);//agregado
            parametros.Add("@Unidad", dto.Unidad);//agregado
            parametros.Add("@PrecioUnitario", dto.PrecioUnitario);
            parametros.Add("@Observacion", dto.Observacion);
            parametros.Add("@Fecha", dto.Fecha);
            parametros.Add("@Usuario", user);

            try
            {
                var resultado = await connection.QueryFirstOrDefaultAsync<string>(
                    "sp_ActualizarBien",
                    parametros,
                    commandType: CommandType.StoredProcedure
                );

                // Si el SP devuelve un mensaje de éxito, confirmamos
                return resultado != null && resultado.Contains("completada", StringComparison.OrdinalIgnoreCase);
            }
            catch (SqlException ex)
            {
                // Aquí puedes registrar el error en logs si tienes ILogger
                throw new Exception($"Error al actualizar combustible: {ex.Message}", ex);
            }

        }

        public async Task<bool> DeleteCombustibleREPO(int id, string usuario)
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
