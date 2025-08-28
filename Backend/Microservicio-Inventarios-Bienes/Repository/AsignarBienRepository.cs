namespace Microservicio_Inventarios_Bienes.Repository
{
    using Dapper;
    using Microservicio_Inventarios_Bienes.Data;
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;

    public class AsignarBienRepository : IAsignarBienRepository
    {
        private readonly DapperContext _context;
        public AsignarBienRepository(DapperContext context) => _context = context;

        public async Task<IEnumerable<AsignarBienDto>> GetAllAsync()
        {
            var query = "SELECT * FROM asignar_bien";
            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<AsignarBienDto>(query);
        }

        public async Task<AsignarBienDto?> GetByIdAsync(int id)
        {
            var query = "SELECT * FROM asignar_bien WHERE id_asignacion_bien=@Id";
            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<AsignarBienDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreateAsignarBienDto dto)
        {
            var query = @"INSERT INTO asignar_bien
                      (id_bienes, id_empleado, id_almacen, cantidad_entregada, fecha_asignacion, fecha_devolucion)
                      VALUES (@Id_Bienes, @Id_Empleado, @Id_Almacen, @CantidadEntregada, @FechaAsignacion, @FechaDevolucion);
                      SELECT CAST(SCOPE_IDENTITY() AS int);";
            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateAsignarBienDto dto)
        {
            var query = @"UPDATE asignar_bien
                      SET id_bienes=@Id_Bienes,
                          id_empleado=@Id_Empleado,
                          id_almacen=@Id_Almacen,
                          cantidad_entregada=@CantidadEntregada,
                          fecha_asignacion=@FechaAsignacion,
                          fecha_devolucion=@FechaDevolucion
                      WHERE id_asignacion_bien=@Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { dto.Id_Bienes, dto.Id_Empleado, dto.Id_Almacen, dto.CantidadEntregada, dto.FechaAsignacion, dto.FechaDevolucion, Id = id });
            return rows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM asignar_bien WHERE id_asignacion_bien=@Id";
            using var connection = _context.CreateConnection();
            var rows = await connection.ExecuteAsync(query, new { Id = id });
            return rows > 0;
        }
    }

}
