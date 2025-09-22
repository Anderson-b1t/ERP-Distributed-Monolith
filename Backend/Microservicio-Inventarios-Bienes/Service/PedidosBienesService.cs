using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class PedidosBienesService : IPedidosBienesService
    {
        private readonly IPedidosBienesRepository _repository;

        public PedidosBienesService(IPedidosBienesRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<PedidosBienesDto>> GetPedidosBienesAsync()
        {
            return await _repository.GetPedidosBienesAsync();
        }

  
        public async Task<PedidosBienesDto?> GetPedidoBienAsync(int idPedido)
        {
            return await _repository.GetPedidoBienAsync(idPedido);
        }

    
        public async Task<int> CrearPedidoBienAsync(PedidosBienesDto pedido)
        {
            return await _repository.CrearPedidoBienAsync(pedido);
        }

        public async Task<bool> ActualizarPedidoBienAsync(PedidosBienesDto pedido)
        {
            return await _repository.ActualizarPedidoBienAsync(pedido);
        }

        public async Task<bool> EliminarPedidoBienAsync(int idPedido)
        {
            return await _repository.EliminarPedidoBienAsync(idPedido);
        }

        public async Task<IEnumerable<PedidosBienesDto>> GetPedidosPendientesAsync(int idAlmacenCentral)
        {
            return await _repository.GetPedidosPendientesAsync(idAlmacenCentral);
        }

        public async Task<IEnumerable<PedidosBienesDto>> GetPedidosConfirmadosAsync(int idAlmacenCentral)
        {
            return await _repository.GetPedidosConfirmadosAsync(idAlmacenCentral);
        }


      

        public async Task<IEnumerable<PedidosBienesDto>> GetPedidosConfirmadosParaCampamentosAsync(int? idAlmacenSolicitante = null)
        {
            return await _repository.GetPedidosConfirmadosParaCampamentosAsync(idAlmacenSolicitante);
        }

        public async Task<bool> ActualizarLeidoAsync(int idPedido, bool leido)
        {
            return await _repository.ActualizarLeidoAsync(idPedido, leido);
        }


        public async Task<bool> MarcarTodosLeidosAsync(IEnumerable<int> ids)
        {
            return await _repository.MarcarTodosLeidosAsync(ids);
        }
    }
}
