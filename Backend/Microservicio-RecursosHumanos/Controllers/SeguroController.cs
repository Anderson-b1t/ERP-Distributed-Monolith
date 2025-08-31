
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class SeguroController : ControllerBase
    {
        private readonly ISeguroService _service;

        public SeguroController(ISeguroService service)
        {
            _service = service;
        }

        // GET: api/seguro
        [HttpGet]
        public async Task<ActionResult<IEnumerable<SeguroDto>>> GetAll()
        {
            var seguros = await _service.GetAllAsync();
            return Ok(seguros);
        }

        // GET: api/seguro/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<SeguroDto>> GetById(int id)
        {
            var seguro = await _service.GetByIdAsync(id);
            return Ok(seguro);
            // Si no existe, el servicio lanza excepción -> la maneja el middleware
        }

        // POST: api/seguro
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateSeguroDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/seguro/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateSeguroDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/seguro/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
    }
}
