using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface IRecepcionBienesCampamentoService
    {
        Task<IEnumerable<RecepcionBienesCampamentoDto>> GetPendientesAsync(int idAlmacen);
        Task<(bool Success, string Message)> ConfirmarRecepcionAsync(ConfirmarRecepcionDto dto, string usuario);
    }
}
