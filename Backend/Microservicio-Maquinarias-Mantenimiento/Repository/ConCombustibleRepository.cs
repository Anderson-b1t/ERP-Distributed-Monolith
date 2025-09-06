using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Models;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class ConCombustibleRepository:IConCombustibleRepository
    {
        private readonly DapperContext _context;
        public ConCombustibleRepository(DapperContext con)
        {
            _context = con;

        }
        public async Task<IEnumerable<ConCombustibleDto>> ListadoConCombustibleREPO()
        {

            try
            {
                var query = "SELECT * FROM ConsumoCombustible";

                using var conexion = _context.CreateConnection();

                var ConCombustible= await conexion.QueryAsync<ConsumoCombustible>(query);

                var listaMaquinas = new List<ConCombustibleDto>();

                foreach (var bien in ConCombustible)
                {
                    var maquina = new ConCombustibleDto
                    {
                        IdConCombustible = bien.IdConCombustible,
                        IdAsignacionBien = bien.IdAsignacionBien,
                        id_bienes= bien.id_bienes,
                        CantidadAsignada = bien.CantidadAsignada,
                        Fecha = bien.Fecha,
                        Ruta = bien.Ruta,
                        Observaciones = bien.Observaciones
                    };

                    listaMaquinas.Add(maquina);
                }

                return listaMaquinas;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener maquinarias: {ex.Message}");
                return new List<ConCombustibleDto>();
            }
        }
    }
}
