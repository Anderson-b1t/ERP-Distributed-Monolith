using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Models;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class ConRepuestosRepository: IConRepuestosRepository
    {
        private readonly DapperContext _context;
        public ConRepuestosRepository(DapperContext con)
        {
            _context = con;

        }
        public async Task<IEnumerable<ConRepuestosDto>> ListadoConRepuestosREPO()
        {

            try
            {
                var query = "SELECT * FROM ConsumoRepuestos";

                using var conexion = _context.CreateConnection();

                ////--si no concatenamos--////
                var listaMaquinas= await conexion.QueryAsync<ConRepuestosDto>(query);

                ////----si concatenamos----/////

                //var ConCombustible = await conexion.QueryAsync<ConsumoRepuestos>(query);

                //var listaMaquinas = new List<ConRepuestosDto>();

                //foreach (var bien in ConCombustible)
                //{
                //    var maquina = new ConRepuestosDto
                //    {
                //        IdConRepuestos = bien.IdConRepuestos,
                //        IdAsignacionBien = bien.IdAsignacionBien,
                //        id_bienes = bien.id_bienes,
                //        Cantidad = bien.Cantidad,
                //        Fecha = bien.Fecha,

                //        Observaciones = bien.Observaciones
                //    };

                //    listaMaquinas.Add(maquina);
                //}

                return listaMaquinas;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener maquinarias: {ex.Message}");
                return new List<ConRepuestosDto>();
            }
        }
        }
}
