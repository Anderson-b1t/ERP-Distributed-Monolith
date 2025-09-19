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
                dto.id_combustible,
                IdAsignacionBien=0,
                dto.id_bienes,//id maquina
                dto.cantidadAsignada,
                dto.fecha,
                dto.ruta,
                dto.observaciones,
       
                //dto.IdAlmacen,
        
            
               // Usuario = user
            };

            return await connection.ExecuteScalarAsync<int>(
                "create ",
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }
    }
}
