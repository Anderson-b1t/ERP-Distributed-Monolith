using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Service.IService;
using System.Threading.Tasks;

namespace Microservicio_RecursosHumanos.Service
{
    public class UsuarioAlmacenService : IUsuarioAlmacenService
    {
        private readonly IUsuarioAlmacenRepository _repository;

        public UsuarioAlmacenService(IUsuarioAlmacenRepository repository)
        {
            _repository = repository;
        }

        // 🔹 Crear asignación usuario-almacén
        public async Task<int> CrearAsignacionAsync(int idUsuario, int idAlmacen)
        {
            return await _repository.CrearAsync(idUsuario, idAlmacen);
        }

        // 🔹 Obtener almacén asignado a un usuario
        public async Task<int?> ObtenerAlmacenPorUsuarioAsync(int idUsuario)
        {
            return await _repository.ObtenerAlmacenPorUsuarioAsync(idUsuario);
        }

        // 🔹 Actualizar almacén de un usuario
        public async Task<bool> ActualizarAlmacenAsync(int idUsuario, int idAlmacen)
        {
            return await _repository.ActualizarAlmacenAsync(idUsuario, idAlmacen);
        }
    }
}
