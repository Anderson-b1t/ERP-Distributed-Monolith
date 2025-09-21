using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class StockCampamentoController : ControllerBase
    {
        private readonly IStockCampamentoService _service;

        public StockCampamentoController(IStockCampamentoService service)
        {
            _service = service;
        }

        // 1. Listar stock de un almacén
        [HttpGet("PorAlmacen/{idAlmacen}")]
        public async Task<IActionResult> GetStockPorAlmacen(int idAlmacen)
        {
            var result = await _service.GetStockPorAlmacenAsync(idAlmacen);
            return Ok(result);
        }

        // 2. Consultar stock de un bien específico en un almacén
        [HttpGet("PorBien/{idBien}/{idAlmacen}")]
        public async Task<IActionResult> GetStockPorBien(int idBien, int idAlmacen)
        {
            var result = await _service.GetStockPorBienAsync(idBien, idAlmacen);
            if (result == null)
                return NotFound($"No se encontró stock del bien {idBien} en el almacén {idAlmacen}");

            return Ok(result);
        }

        // 3. Insertar nuevo stock (si no existe)
        [HttpPost]
        public async Task<IActionResult> InsertarStock([FromBody] StockCampamento stock)
        {
            var id = await _service.InsertarStockAsync(stock);
            return Ok(new { Success = true, Id = id });
        }

        // 4. Actualizar stock (sumar/restar)
        [HttpPut("Actualizar")]
        public async Task<IActionResult> ActualizarStock(int idBien, int idAlmacen, int cantidad)
        {
            var updated = await _service.ActualizarStockAsync(idBien, idAlmacen, cantidad);
            if (!updated)
                return BadRequest("No se pudo actualizar el stock.");

            return Ok(new { Success = true, Mensaje = "Stock actualizado correctamente" });
        }
    }
}
