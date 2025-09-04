using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class ConRepuestoRepository: IConRepuestoRepository
    {
        private readonly DapperContext _context;
        public ConRepuestoRepository(DapperContext con)
        {
            _context = con;

        }
    }
}
