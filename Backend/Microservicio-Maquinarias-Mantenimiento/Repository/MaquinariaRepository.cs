using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Models;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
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
                var query = "SELECT * FROM bienes WHERE id_categoria = @CategoriaId";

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
                        Imagen=bien.imagen,
                        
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

        public async Task<int> CreateNuevaMaquinaria(RegistroMaquinariaDto dto, string user)
        {

            var fecha = dto.Fecha.Date; // fecha sin hora (del front)
            var zonaPeru = TimeZoneInfo.FindSystemTimeZoneById("SA Pacific Standard Time");
            var ahora = TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, zonaPeru);


            var fechaCompleta = new DateTime(
                fecha.Year, fecha.Month, fecha.Day,
                ahora.Hour, ahora.Minute, ahora.Second
            );
            dto.Fecha = fechaCompleta;

            using var connection = _context.CreateConnection();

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
                dto.Fecha,  
                Usuario = user
            };

            return await connection.ExecuteScalarAsync<int>(
                "sp_RegistroMaquina",
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }




    }
}
