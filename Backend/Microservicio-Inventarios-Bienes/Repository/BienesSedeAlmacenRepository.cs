using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using System.Collections.Generic;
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
                            estado AS Estado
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
                            estado AS Estado
                        FROM BienesSedeAlmacen
                        WHERE id_bsa = @IdBsa";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<BienesSedeAlmacenDto>(sql, new { IdBsa = idBsa });
        }

        // Crear registro
        public async Task<int> CreateAsync(CreateBienesSedeAlmacenDto dto)
        {
            var sql = @"
                INSERT INTO BienesSedeAlmacen (id_bienes, id_almacen, cantidad, fecha_asignacion, estado)
                VALUES (@IdBienes, @IdAlmacen, @Cantidad, COALESCE(@FechaAsignacion, GETDATE()), @Estado);
                SELECT CAST(SCOPE_IDENTITY() AS INT);";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(sql, dto);
        }

        // Actualizar registro
        public async Task<bool> UpdateAsync(UpdateBienesSedeAlmacenDto dto)
        {
            var sql = @"
                UPDATE BienesSedeAlmacen
                SET id_bienes = @IdBienes,
                    id_almacen = @IdAlmacen,
                    cantidad = @Cantidad,
                    fecha_asignacion = @FechaAsignacion,
                    estado = @Estado
                WHERE id_bsa = @IdBsa";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(sql, dto);
            return affectedRows > 0;
        }

        // Eliminar registro
        public async Task<bool> DeleteAsync(int idBsa)
        {
            var sql = "DELETE FROM BienesSedeAlmacen WHERE id_bsa = @IdBsa";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(sql, new { IdBsa = idBsa });
            return affectedRows > 0;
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
                            estado AS Estado
                        FROM BienesSedeAlmacen
                        WHERE id_almacen = @IdAlmacen";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<BienesSedeAlmacenDto>(sql, new { IdAlmacen = idAlmacen });
        }
    }
}
