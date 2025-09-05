using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.DTOs;
using System.Data;

namespace Microservicio_Inventarios_Bienes.Repositories
{
    public class BienesRepository : IBienesRepository
    {
        private readonly DapperContext _context;

        public BienesRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<BienesDto>> GetAllAsync()
        {
            var query = @"SELECT 
                            id_bienes AS Id_Bienes,
                            nombre AS Nombre,
                            marca AS Marca,
                            codigo AS Codigo,
                            unidad AS Unidad,
                            id_categoria AS Id_Categoria,
                            descripcion AS Descripcion,
                            imagen AS Imagen
                          FROM bienes";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<BienesDto>(query);
        }

        public async Task<BienesDto?> GetByIdAsync(int id)
        {
            var query = @"SELECT 
                            id_bienes AS Id_Bienes,
                            nombre AS Nombre,
                            marca AS Marca,
                            codigo AS Codigo,
                            unidad AS Unidad,
                            id_categoria AS Id_Categoria,
                            descripcion AS Descripcion,
                            imagen AS Imagen
                          FROM bienes
                          WHERE id_bienes = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<BienesDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateBienesDto dto)
        {
            using var connection = _context.CreateConnection();

            var parameters = new
            {
                dto.Nombre,
                dto.Marca,
                dto.Codigo,
                dto.Unidad,
                IdCategoria = dto.Id_Categoria, 
                dto.Descripcion,
                dto.Imagen,
                dto.IdAlmacen,
                // No es necesario enviar Cantidad ni TipoMovimiento
                // si quieres que se usen los valores por defecto del SP
                Fecha = DateTime.Now,
                Usuario = dto.Usuario
            };

            return await connection.ExecuteScalarAsync<int>(
                "sp_CrearBien",
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }


        public async Task<bool> UpdateAsync(int id, UpdateBienesDto dto)
        {
            var query = @"
                UPDATE bienes
                SET nombre = @Nombre,
                    marca = @Marca,
                    codigo = @Codigo,
                    unidad = @Unidad,
                    id_categoria = @Id_Categoria,
                    descripcion = @Descripcion,
                    imagen = @Imagen
                WHERE id_bienes = @Id";

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query,
                new
                {
                    dto.Nombre,
                    dto.Marca,
                    dto.Codigo,
                    dto.Unidad,
                    dto.Id_Categoria,
                    dto.Descripcion,
                    dto.Imagen,
                    Id = id
                });

            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM bienes WHERE id_bienes = @Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }
    }
}
