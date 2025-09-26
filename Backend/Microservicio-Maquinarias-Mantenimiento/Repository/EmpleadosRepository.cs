using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using Microsoft.EntityFrameworkCore;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class EmpleadosRepository: IEmpleadosRepository
    {
        private readonly DapperContext _context;
        public EmpleadosRepository(DapperContext con)
        {
            _context = con;

        }

        public async Task<IEnumerable<EmpleadosDto>> SoloListadoEmpleados()
        {
            try
            {
                using var conexion = _context.CreateConnection();

                var query = @"
            SELECT e.id_empleado,
                   e.dni,
                   e.nombres,
                   e.apellidos,
                   e.telefono,
                   e.direccion,
                   e.correo,
                   e.fecha_nacimiento,
                   e.foto_url
            FROM empleados e
            INNER JOIN empleadoarea ea 
                ON e.id_empleado = ea.id_empleado
            WHERE ea.id_area = 8
              AND ea.estado = 'Activo';
        ";

                var lista = await conexion.QueryAsync<EmpleadosDto>(query);
                return lista.ToList();
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener los empleados: {ex.Message}");
                return new List<EmpleadosDto>();
            }
        }
    }
}
