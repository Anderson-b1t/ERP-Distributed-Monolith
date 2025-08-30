using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class PlanillaRepository : IPlanillaRepository
    {
        private readonly DapperContext _context;

        public PlanillaRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<PlanillaDto>> GetAllAsync()
        {
            var query = @"
                SELECT 
                    id_planilla AS Id_Planilla,
                    id_empleado AS Id_Empleado,
                    sueldo AS Sueldo,
                    mes AS Mes,
                    anio AS Anio,
                    tipo_pago AS Tipo_Pago,
                    id_empresa AS Id_Empresa
                FROM planilla";

            using var connection = _context.CreateConnection();
            return await connection.QueryAsync<PlanillaDto>(query);
        }

        public async Task<PlanillaDto?> GetByIdAsync(int id)
        {
            var query = @"
                SELECT 
                    id_planilla AS Id_Planilla,
                    id_empleado AS Id_Empleado,
                    sueldo AS Sueldo,
                    mes AS Mes,
                    anio AS Anio,
                    tipo_pago AS Tipo_Pago,
                    id_empresa AS Id_Empresa
                FROM planilla
                WHERE id_planilla = @Id";

            using var connection = _context.CreateConnection();
            return await connection.QueryFirstOrDefaultAsync<PlanillaDto>(query, new { Id = id });
        }

        public async Task<int> CreateAsync(CreatePlanillaDto dto)
        {
            var query = @"
                INSERT INTO planilla (id_empleado, sueldo, mes, anio, tipo_pago, id_empresa)
                VALUES (@Id_Empleado, @Sueldo, @Mes, @Anio, @Tipo_Pago, @Id_Empresa);
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";

            using var connection = _context.CreateConnection();
            return await connection.ExecuteScalarAsync<int>(query, dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdatePlanillaDto dto)
        {
            var query = @"
                UPDATE planilla
                SET 
                    id_empleado = @Id_Empleado,
                    sueldo = @Sueldo,
                    mes = @Mes,
                    anio = @Anio,
                    tipo_pago = @Tipo_Pago,
                    id_empresa = @Id_Empresa
                WHERE id_planilla = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new
            {
                dto.Id_Empleado,
                dto.Sueldo,
                dto.Mes,
                dto.Anio,
                dto.Tipo_Pago,
                dto.Id_Empresa,
                Id = id
            });
            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM planilla WHERE id_planilla = @Id";

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { Id = id });
            return affectedRows > 0;
        }
    }
}
