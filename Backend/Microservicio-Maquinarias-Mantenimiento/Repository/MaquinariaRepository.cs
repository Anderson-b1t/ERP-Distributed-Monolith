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

        public async Task<int> CreateNuevaMaquinaria(CreateBienesDto dto)
        {
            using var connection = _context.CreateConnection();

            var parameters = new
            {
                dto.Nombre,
                dto.Marca,
                dto.Codigo,
                dto.Unidad,
                //IdCategoria = dto.Id_Categoria,
                IdCategoria = 2,
                dto.Descripcion,
                dto.Imagen,
                dto.IdAlmacen,
                // No es necesario enviar Cantidad ni TipoMovimiento
                // si quieres que se usen los valores por defecto del SP
                Fecha = DateTime.Now,
                Usuario = "Mecanico"
                //Usuario = dto.Usuario
            };

            return await connection.ExecuteScalarAsync<int>(
                "sp_CrearBien",
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }
    }
}
