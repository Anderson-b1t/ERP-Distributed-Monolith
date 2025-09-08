using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.DTOs;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class MovimientosStockController : ControllerBase
    {
        private readonly IMovimientosStockService _service;

        public MovimientosStockController(IMovimientosStockService service)
        {
            _service = service;
        }

        // 🔹 GET: api/MovimientosStock
        [HttpGet]
        public async Task<IEnumerable<MovimientosStockDto>> GetAll()
            => await _service.GetAllAsync();

        // 🔹 GET: api/MovimientosStock/5
        [HttpGet("{id}")]
        public async Task<ActionResult<MovimientosStockDto>> GetById(int id)
        {
            var movimiento = await _service.GetByIdAsync(id);
            if (movimiento == null)
                throw new KeyNotFoundException($"No se encontró el movimiento con ID {id}");
            return Ok(movimiento);
        }

        // 🔹 POST: api/MovimientosStock
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateMovimientosStockDto dto)
        {
            var newId = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = newId }, newId);
        }

        // 🔹 PUT: api/MovimientosStock/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateMovimientosStockDto dto)
        {
            var updated = await _service.UpdateAsync(id, dto);
            if (!updated)
                throw new KeyNotFoundException($"No se encontró el movimiento con ID {id}");
            return NoContent(); // Middleware transforma a { success:true, message:"Actualizado correctamente" }
        }

        // 🔹 DELETE: api/MovimientosStock/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted)
                throw new KeyNotFoundException($"No se encontró el movimiento con ID {id}");
            return NoContent(); // Middleware transforma a { success:true, message:"Registro eliminado correctamente" }
        }
    }
}
