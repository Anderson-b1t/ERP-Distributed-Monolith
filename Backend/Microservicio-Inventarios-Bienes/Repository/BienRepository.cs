using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.DTOs;
using Microservicio_Inventarios_Bienes.Models;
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
            var query = @"
                SELECT b.*, t.nombre AS TipoBienNombre
                FROM bienes b
                LEFT JOIN TipoBien t ON b.Id_TipoBien = t.Id_TipoBien";

            using var connection = _context.CreateConnection();
            var bienes = await connection.QueryAsync<BienesDto>(query);

            // Convertir Imagen a Base64
            foreach (var b in bienes)
            {
                if (!string.IsNullOrEmpty(b.Imagen))
                    b.Imagen = Convert.ToBase64String(Convert.FromBase64String(b.Imagen));
            }

            return bienes;
        }

        public async Task<BienesDto?> GetByIdAsync(int id)
        {
            var query = @"
                SELECT b.*, t.nombre AS TipoBienNombre
                FROM bienes b
                LEFT JOIN TipoBien t ON b.Id_TipoBien = t.Id_TipoBien
                WHERE b.Id_Bienes = @Id";

            using var connection = _context.CreateConnection();
            var bien = await connection.QueryFirstOrDefaultAsync<BienesDto>(query, new { Id = id });

            if (bien == null) return null;

            if (!string.IsNullOrEmpty(bien.Imagen))
                bien.Imagen = Convert.ToBase64String(Convert.FromBase64String(bien.Imagen));

            return bien;
        }

        public async Task<int> CreateAsync(CreateBienesDto dto)
        {
            var query = @"INSERT INTO bienes (Nombre, Marca, Codigo, Unidad, Id_Categoria, Descripcion, Imagen, Id_TipoBien)
                          VALUES (@Nombre, @Marca, @Codigo, @Unidad, @Id_Categoria, @Descripcion, @Imagen, @Id_TipoBien);
                          SELECT CAST(SCOPE_IDENTITY() as int);";

            var parametros = new
            {
                dto.Nombre,
                dto.Marca,
                dto.Codigo,
                dto.Unidad,
                dto.Id_Categoria,
                dto.Descripcion,
                Imagen = dto.Imagen,   // ya es byte[]
                dto.Id_TipoBien
            };

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, parametros);
        }

        public async Task<bool> UpdateAsync(int id, UpdateBienesDto dto)
        {
            var query = @"UPDATE bienes 
                          SET Nombre=@Nombre, Marca=@Marca, Codigo=@Codigo, Unidad=@Unidad, 
                              Id_Categoria=@Id_Categoria, Descripcion=@Descripcion, Imagen=@Imagen, Id_TipoBien=@Id_TipoBien
                          WHERE Id_Bienes = @Id";

            var parametros = new
            {
                dto.Nombre,
                dto.Marca,
                dto.Codigo,
                dto.Unidad,
                dto.Id_Categoria,
                dto.Descripcion,
                Imagen = dto.Imagen, // byte[]
                dto.Id_TipoBien,
                Id = id
            };

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, parametros);
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM bienes WHERE Id_Bienes = @Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }
    }
}
