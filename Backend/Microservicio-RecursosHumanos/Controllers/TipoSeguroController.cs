using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class TipoSeguroController : ControllerBase
    {
        private readonly ITipoSeguroService _service;

        public TipoSeguroController(ITipoSeguroService service)
        {
            _service = service;
        }

        // GET: api/tiposeguro
        [HttpGet]
        public async Task<ActionResult<IEnumerable<TipoSeguroDto>>> GetAll()
        {
            var tipos = await _service.GetAllAsync();
            return Ok(tipos);
        }

        // GET: api/tiposeguro/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<TipoSeguroDto>> GetById(int id)
        {
            var tipo = await _service.GetByIdAsync(id);
            return Ok(tipo);
            // Si no existe, el servicio lanza excepción -> la maneja el middleware
        }

        // POST: api/tiposeguro
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateTipoSeguroDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/tiposeguro/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateTipoSeguroDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/tiposeguro/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
    }
}
