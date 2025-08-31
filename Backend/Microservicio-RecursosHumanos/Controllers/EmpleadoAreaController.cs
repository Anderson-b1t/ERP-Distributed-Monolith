
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EmpleadoAreaController : ControllerBase
    {
        private readonly IEmpleadoAreaService _service;

        public EmpleadoAreaController(IEmpleadoAreaService service)
        {
            _service = service;
        }

        // GET: api/EmpleadoArea
        [HttpGet]
        public async Task<ActionResult<IEnumerable<EmpleadoAreaDto>>> GetAll()
        {
            var empleadoAreas = await _service.GetAllAsync();
            return Ok(empleadoAreas);
        }

        // GET: api/EmpleadoArea/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<EmpleadoAreaDto>> GetById(int id)
        {
            var empleadoArea = await _service.GetByIdAsync(id);
            return Ok(empleadoArea);
            // Si no existe, el servicio lanza excepción -> middleware la maneja
        }

        // POST: api/EmpleadoArea
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateEmpleadoAreaDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/EmpleadoArea/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateEmpleadoAreaDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
            // Si no existe o hay error -> middleware responde
        }

        // DELETE: api/EmpleadoArea/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
            // Si no existe o hay error -> middleware responde
        }
    }
}
