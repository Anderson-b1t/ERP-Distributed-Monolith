using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class movimientosStockController : ControllerBase
    {
        private readonly ImovimientosStockService _service;

        public movimientosStockController(ImovimientosStockService service)
        {
            _service = service;
        }

        // GET: api/movimientosStock
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var movimientos = await _service.GetAllAsync();
            return Ok(movimientos);
        }

        // GET: api/movimientosStock/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var movimiento = await _service.GetByIdAsync(id);
            if (movimiento == null)
                return NotFound(new { message = $"Movimiento con Id {id} no encontrado" });

            return Ok(movimiento);
        }

        // POST: api/movimientosStock
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] MovimientosStockCreateDto dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Datos inválidos" });

            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/movimientosStock/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] movimientosStockDto dto)
        {
            if (dto == null || dto.IdMovimiento != id)
                return BadRequest(new { message = "El Id del movimiento no coincide" });

            var updated = await _service.UpdateAsync(dto);
            if (!updated)
                return NotFound(new { message = $"Movimiento con Id {id} no encontrado" });

            return NoContent();
        }

        // DELETE: api/movimientosStock/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted)
                return NotFound(new { message = $"Movimiento con Id {id} no encontrado" });

            return NoContent();
        }
    }
}
