using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;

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
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/EmpleadoSede/{idEmpleado}/{idSede}
        [HttpGet("{idEmpleado:int}/{idSede:int}")]
        public async Task<IActionResult> GetById(int idEmpleado, int idSede)
        {
            var result = await _service.GetByIdAsync(idEmpleado, idSede);
            if (result == null)
                return NotFound(new { success = false, message = "Asignación no encontrada." });

            return Ok(result);
        }

        // POST: api/EmpleadoSede
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateEmpleadoSedeDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { idEmpleado = dto.IdEmpleado, idSede = dto.IdSede }, dto);
        }

        // PUT: api/EmpleadoSede/{idEmpleado}/{idSede}
        [HttpPut("{idEmpleado:int}/{idSede:int}")]
        public async Task<IActionResult> Update(int idEmpleado, int idSede, [FromBody] UpdateEmpleadoSedeDto dto)
        {
            var success = await _service.UpdateAsync(idEmpleado, idSede, dto);
            if (!success)
                return NotFound(new { success = false, message = "No se pudo actualizar la asignación." });

            return NoContent();
        }

        // DELETE: api/EmpleadoSede/{idEmpleado}/{idSede}
        [HttpDelete("{idEmpleado:int}/{idSede:int}")]
        public async Task<IActionResult> Delete(int idEmpleado, int idSede)
        {
            var success = await _service.DeleteAsync(idEmpleado, idSede);
            if (!success)
                return NotFound(new { success = false, message = "No se pudo eliminar la asignación." });

            return NoContent();
        }
    }
}
