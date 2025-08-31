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
                SELECT b.id_bienes, b.nombre, b.marca, b.codigo, b.unidad,
                       b.id_categoria, b.descripcion, b.imagen, 
                       b.id_tipo_bien, t.nombre AS TipoBienNombre
                FROM bienes b
                LEFT JOIN TipoBien t ON b.id_tipo_bien = t.id_tipo_bien";

            using var connection = _context.CreateConnection();
            var bienes = await connection.QueryAsync<BienesDto>(query);

            foreach (var b in bienes)
            {
                if (b.Imagen != null && b.Imagen.Length > 0)
                    b.ImagenBase64 = Convert.ToBase64String(b.Imagen);
            }

            return bienes;
        }

        public async Task<BienesDto?> GetByIdAsync(int id)
        {
            var query = @"
                SELECT b.id_bienes, b.nombre, b.marca, b.codigo, b.unidad,
                       b.id_categoria, b.descripcion, b.imagen, 
                       b.id_tipo_bien, t.nombre AS TipoBienNombre
                FROM bienes b
                LEFT JOIN TipoBien t ON b.id_tipo_bien = t.id_tipo_bien
                WHERE b.id_bienes = @Id";

            using var connection = _context.CreateConnection();
            var bien = await connection.QueryFirstOrDefaultAsync<BienesDto>(query, new { Id = id });

            if (bien == null) return null;

            if (bien.Imagen != null && bien.Imagen.Length > 0)
                bien.ImagenBase64 = Convert.ToBase64String(bien.Imagen);

            return bien;
        }

        public async Task<int> CreateAsync(CreateBienesDto dto, int idAlmacen)
        {
            using var connection = _context.CreateConnection();
            using var transaction = connection.BeginTransaction();

            try
            {
                var insertBienQuery = @"
                    INSERT INTO bienes (nombre, marca, codigo, unidad, id_categoria, descripcion, imagen, id_tipo_bien)
                    VALUES (@Nombre, @Marca, @Codigo, @Unidad, @Id_Categoria, @Descripcion, @Imagen, @Id_TipoBien);
                    SELECT CAST(SCOPE_IDENTITY() as int);";

                var bienParams = new
                {
                    dto.Nombre,
                    dto.Marca,
                    dto.Codigo,
                    dto.Unidad,
                    Id_Categoria = dto.Id_Categoria,
                    dto.Descripcion,
                    dto.Imagen, // byte[]
                    Id_TipoBien = dto.Id_TipoBien
                };

                int idBien = await connection.ExecuteScalarAsync<int>(insertBienQuery, bienParams, transaction);

                var insertStockQuery = @"
                    INSERT INTO stock (id_bienes, id_almacen, cantidad)
                    VALUES (@IdBien, @IdAlmacen, @Cantidad);";

                await connection.ExecuteAsync(insertStockQuery, new
                {
                    IdBien = idBien,
                    IdAlmacen = idAlmacen,
                    Cantidad = dto.CantidadTotal
                }, transaction);

                var insertMovimientoQuery = @"
                    INSERT INTO movimientos_stock (id_bienes, id_almacen, cantidad, tipo_movimiento, fecha, observaciones)
                    VALUES (@IdBien, @IdAlmacen, @Cantidad, 'Ingreso', GETDATE(), 'Ingreso inicial del bien');";

                await connection.ExecuteAsync(insertMovimientoQuery, new
                {
                    IdBien = idBien,
                    IdAlmacen = idAlmacen,
                    Cantidad = dto.CantidadTotal
                }, transaction);

                transaction.Commit();
                return idBien;
            }
            catch
            {
                transaction.Rollback();
                throw;
            }
        }

        public async Task<bool> UpdateAsync(int id, UpdateBienesDto dto)
        {
            var query = @"UPDATE bienes 
                          SET nombre=@Nombre, marca=@Marca, codigo=@Codigo, unidad=@Unidad, 
                              id_categoria=@Id_Categoria, descripcion=@Descripcion, 
                              imagen=@Imagen, id_tipo_bien=@Id_TipoBien
                          WHERE id_bienes = @Id";

            var parametros = new
            {
                dto.Nombre,
                dto.Marca,
                dto.Codigo,
                dto.Unidad,
                dto.Id_Categoria,
                dto.Descripcion,
                dto.Imagen, // byte[]
                dto.Id_TipoBien,
                Id = id
            };

            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, parametros);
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
