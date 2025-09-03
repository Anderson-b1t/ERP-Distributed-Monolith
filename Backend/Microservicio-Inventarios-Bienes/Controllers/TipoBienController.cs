using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TipoBienController : ControllerBase
    {
        private readonly ITipoBienService _service;

        public TipoBienController(ITipoBienService service)
        {
            _service = service;
        }

        // GET: api/TipoBien
        [HttpGet]
        public async Task<IEnumerable<TipoBienDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/TipoBien/5
        [HttpGet("{id}")]
        public async Task<ActionResult<TipoBienDto>> GetById(int id)
        {
            var tipoBien = await _service.GetByIdAsync(id);
            if (tipoBien == null) return NotFound();
            return Ok(tipoBien);
        }

        // POST: api/TipoBien
        [HttpPost]
        public async Task<ActionResult<TipoBienDto>> Create([FromBody] CreateTipoBienDto dto)
        {
            var created = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = created.Id_TipoBien }, created);
        }

        // PUT: api/TipoBien/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateTipoBienDto dto)
        {
            var updated = await _service.UpdateAsync(id, dto);
            if (!updated) return NotFound();
            return NoContent();
        }

        // DELETE: api/TipoBien/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }
    }
}
