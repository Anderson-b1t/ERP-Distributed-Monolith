using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PedidosBienesController : ControllerBase
    {
        private readonly IPedidosBienesService _service;

        public PedidosBienesController(IPedidosBienesService service)
        {
            _service = service;
        }

        // GET: api/PedidosBienes
        [HttpGet]
        public async Task<ActionResult<IEnumerable<PedidosBienesDto>>> GetPedidosBienes()
        {
            var pedidos = await _service.GetPedidosBienesAsync();
            return Ok(pedidos);
        }

        // GET: api/PedidosBienes/5
        [HttpGet("{id}")]
        public async Task<ActionResult<PedidosBienesDto>> GetPedidoBien(int id)
        {
            var pedido = await _service.GetPedidoBienAsync(id);
            if (pedido == null)
                return NotFound();

            return Ok(pedido);
        }

        // POST: api/PedidosBienes
        [HttpPost]
        public async Task<ActionResult<int>> CrearPedidoBien([FromBody] PedidosBienesDto pedido)
        {
            var id = await _service.CrearPedidoBienAsync(pedido);
            return CreatedAtAction(nameof(GetPedidoBien), new { id = id }, id);
        }

        // PUT: api/PedidosBienes/5
        [HttpPut("{id}")]
        public async Task<IActionResult> ActualizarPedidoBien(int id, [FromBody] PedidosBienesDto pedido)
        {
            if (id != pedido.IdPedido)
                return BadRequest("El Id del pedido no coincide");

            var actualizado = await _service.ActualizarPedidoBienAsync(pedido);
            if (!actualizado)
                return NotFound();

            return NoContent();
        }

        // DELETE: api/PedidosBienes/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> EliminarPedidoBien(int id)
        {
            var eliminado = await _service.EliminarPedidoBienAsync(id);
            if (!eliminado)
                return NotFound();

            return NoContent();
        }



        [HttpGet("pendientes/{idAlmacenCentral}")]
        public async Task<IActionResult> GetPedidosPendientes(int idAlmacenCentral)
        {
            var pedidosPendientes = await _service.GetPedidosPendientesAsync(idAlmacenCentral);
            return Ok(pedidosPendientes);
        }

        [HttpGet("Confirmados/{idAlmacenCentral}")]
        public async Task<IActionResult> GetPedidosConfirmados(int idAlmacenCentral)
        {
            var pedidosConfirmados = await _service.GetPedidosConfirmadosAsync(idAlmacenCentral);
            return Ok(pedidosConfirmados);
        }

        [HttpGet("ConfirmadosParaAlmacen/{idAlmacenSolicitante?}")]
        public async Task<IActionResult> GetPedidosConfirmadosPaCampamento(int? idAlmacenSolicitante = null)
        {
            try
            {
                var pedidosConfirmadosParaCampamento = await _service.GetPedidosConfirmadosParaCampamentosAsync(idAlmacenSolicitante);
                return Ok(pedidosConfirmadosParaCampamento);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { success = false, message = "Ocurrió un error interno en el servidor ❌", error = ex.Message });
            }
        }





        [HttpPut("{idPedido}/leido")]
        public async Task<IActionResult> MarcarLeido(int idPedido, [FromBody] PedidosBienesDto pedido)
        {
            var result = await _service.ActualizarLeidoAsync(idPedido, pedido.Leido);

            if (!result)
                return NotFound(new { message = "Pedido no encontrado" });

            return Ok(new { message = "Pedido marcado como leído" });
        }

        [HttpPut("marcar-todos-leidos")]
        public async Task<IActionResult> MarcarTodosLeidos([FromBody] IEnumerable<int> ids)
        {
            if (ids == null || !ids.Any())
                return BadRequest(new { message = "Debe proporcionar al menos un IdPedido" });

            var result = await _service.MarcarTodosLeidosAsync(ids);

            if (!result)
                return NotFound(new { message = "No se encontraron pedidos para actualizar" });

            return Ok(new { message = "Pedidos marcados como leídos" });
        }



    }
}
