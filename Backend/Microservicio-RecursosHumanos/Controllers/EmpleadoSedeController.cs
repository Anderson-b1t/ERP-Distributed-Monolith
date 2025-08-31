
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EmpleadoSedeController : ControllerBase
    {
        private readonly IEmpleadoSedeService _service;

        public EmpleadoSedeController(IEmpleadoSedeService service)
        {
            _service = service;
        }

        // GET: api/EmpleadoSede
        [HttpGet]
        public async Task<ActionResult<IEnumerable<EmpleadoSedeDto>>> GetAll()
        {
            var empleadoSede = await _service.GetAllAsync();
            return Ok(empleadoSede);
        }

        // GET: api/EmpleadoSede/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<EmpleadoSedeDto>> GetById(int id)
        {
            var empleadoSede = await _service.GetByIdAsync(id);
            return Ok(empleadoSede);
            // Si no existe, el servicio lanza excepción -> la maneja el middleware
        }

        // POST: api/EmpleadoSede
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateEmpleadoSedeDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/EmpleadoSede/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateEmpleadoSedeDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
            // Si no existe o hay error, lo maneja el middleware
        }

        // DELETE: api/EmpleadoSede/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
            // Si no existe o hay error, lo maneja el middleware
        }
    }
}
