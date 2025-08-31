using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AsignarBienController : ControllerBase
    {
        private readonly IAsignarBienService _service;

        public AsignarBienController(IAsignarBienService service)
        {
            _service = service;
        }

        // GET: api/AsignarBien
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AsignarBienDto>>> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result); // si hay error → lo atrapa el middleware
        }

        // GET: api/AsignarBien/5
        [HttpGet("{id}")]
        public async Task<ActionResult<AsignarBienDto>> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null)
                return NotFound(); // middleware también puede estandarizar esto si quieres
            return Ok(result);
        }

        // POST: api/AsignarBien
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateAsignarBienDto dto)
        {
            var newId = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = newId }, newId);
        }

        // PUT: api/AsignarBien/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateAsignarBienDto dto)
        {
            var updated = await _service.UpdateAsync(id, dto);
            if (!updated)
                return NotFound();
            return NoContent();
        }

        // DELETE: api/AsignarBien/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted)
                return NotFound();
            return NoContent();
        }
    }
}
