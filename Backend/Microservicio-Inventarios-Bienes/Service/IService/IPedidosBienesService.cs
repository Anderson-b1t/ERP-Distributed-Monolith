using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface IPedidosBienesService
    {
        Task<IEnumerable<PedidosBienesDto>> GetPedidosBienesAsync();

        Task<PedidosBienesDto?> GetPedidoBienAsync(int idPedido);
    
        Task<int> CrearPedidoBienAsync(PedidosBienesDto pedido);

        Task<bool> ActualizarPedidoBienAsync(PedidosBienesDto pedido);

        Task<bool> EliminarPedidoBienAsync(int idPedido);
        Task<bool> MarcarTodosLeidosAsync(IEnumerable<int> ids);
        Task<bool> ActualizarLeidoAsync(int idPedido, bool leido);
        Task<IEnumerable<PedidosBienesDto>> GetPedidosPendientesAsync(int idAlmacenCentral);
        Task<IEnumerable<PedidosBienesDto>> GetPedidosConfirmadosAsync(int idAlmacenCentral);
        Task<IEnumerable<PedidosBienesDto>> GetPedidosConfirmadosParaCampamentosAsync(int? idAlmacenSolicitante = null);
    }
}
