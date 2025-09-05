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
    }
}
