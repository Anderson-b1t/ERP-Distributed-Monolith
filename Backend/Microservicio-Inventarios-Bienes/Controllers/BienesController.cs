using Microsoft.AspNetCore.Mvc;

using Microservicio_Inventarios_Bienes.Services;
using Microsoft.AspNetCore.Authorization;
using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BienesController : ControllerBase
    {
        private readonly IBienesService _service;

        public BienesController(IBienesService service)
        {
            _service = service;
        }

        // 🔹 GET: api/Bienes
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BienesDto>>> GetAll()
        {
            var bienes = await _service.GetAllAsync();
            return Ok(bienes);
        }

        // 🔹 GET: api/Bienes/5
        [HttpGet("{id}")]
        public async Task<ActionResult<BienesDto>> GetById(int id)
        {
            var bien = await _service.GetByIdAsync(id);
            if (bien == null) return NotFound();
            return Ok(bien);
        }

        // 🔹 POST: api/Bienes?idAlmacen=1
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateBienesDto dto)
        {
            var newId = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = newId }, newId);
        }

        // 🔹 PUT: api/Bienes/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBienesDto dto)
        {
            var updated = await _service.UpdateAsync(id, dto);
            if (!updated) return NotFound();
            return NoContent();
        }

        // 🔹 DELETE: api/Bienes/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }
    }
}