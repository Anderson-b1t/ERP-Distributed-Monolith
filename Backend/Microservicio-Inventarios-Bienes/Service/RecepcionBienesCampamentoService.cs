using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class RecepcionBienesCampamentoService : IRecepcionBienesCampamentoService
    {
        private readonly IRecepcionBienesCampamentoRepository _repository;

        public RecepcionBienesCampamentoService(IRecepcionBienesCampamentoRepository repository)
        {
            _repository = repository;
        }

        // 1️⃣ Obtener todas las recepciones pendientes de un almacén
        public Task<IEnumerable<RecepcionBienesCampamentoDto>> GetPendientesAsync(int idAlmacen)
        {
            return _repository.GetPendientesPorAlmacenAsync(idAlmacen);
        }

        // 2️⃣ Confirmar la recepción de un bien
        public Task<(bool Success, string Message)> ConfirmarRecepcionAsync(ConfirmarRecepcionDto dto, string usuario)
        {
            return _repository.ConfirmarRecepcionAsync(dto, usuario);
        }
    }
}
