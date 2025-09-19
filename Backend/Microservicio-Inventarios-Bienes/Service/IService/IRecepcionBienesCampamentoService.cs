using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface IRecepcionBienesCampamentoService
    {
        Task<IEnumerable<RecepcionBienesCampamentoDto>> GetPendientesAsync(int idAlmacen);
        Task<bool> ConfirmarAsync(ConfirmarRecepcionDto dto, string usuario);
    }
}
