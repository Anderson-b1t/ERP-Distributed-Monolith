using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IRecepcionBienesCampamentoRepository
    {
        Task<IEnumerable<RecepcionBienesCampamentoDto>> GetPendientesPorAlmacenAsync(int idAlmacen);
        Task<(bool Success, string Message)> ConfirmarRecepcionAsync(ConfirmarRecepcionDto dto, string usuario);
    }
}
