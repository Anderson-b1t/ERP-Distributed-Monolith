
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PlanillaController : ControllerBase
    {
        private readonly IPlanillaService _service;

        public PlanillaController(IPlanillaService service)
        {
            _service = service;
        }

        // GET: api/planilla
        [HttpGet]
        public async Task<ActionResult<IEnumerable<PlanillaDto>>> GetAll()
        {
            var planillas = await _service.GetAllAsync();
            return Ok(planillas);
        }

        // GET: api/planilla/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<PlanillaDto>> GetById(int id)
        {
            var planilla = await _service.GetByIdAsync(id);
            return Ok(planilla);
            // Si no existe, el servicio lanza excepción -> la maneja el middleware
        }

        // POST: api/planilla
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreatePlanillaDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/planilla/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdatePlanillaDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/planilla/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }
    }
}
