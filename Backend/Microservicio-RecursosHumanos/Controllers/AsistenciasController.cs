
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class AsistenciasController : ControllerBase
    {
        private readonly IAsistenciasService _service;

        public AsistenciasController(IAsistenciasService service)
        {
            _service = service;
        }

        // GET: api/asistencias
        [HttpGet]
        public async Task<ActionResult<IEnumerable<AsistenciasDto>>> GetAll()
        {
            var asistencias = await _service.GetAllAsync();
            return Ok(asistencias);
        }

        // GET: api/asistencias/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<AsistenciasDto>> GetById(int id)
        {
            var asistencia = await _service.GetByIdAsync(id);
            return Ok(asistencia);
            // Si no existe, el servicio lanza excepción -> la maneja el middleware
        }

        // POST: api/asistencias
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateAsistenciaDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/asistencias/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateAsistenciaDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
            // Si no existe -> el servicio lanza excepción y el middleware responde
        }

        // DELETE: api/asistencias/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
            // Si no existe -> el servicio lanza excepción y el middleware responde
        }
    }
}
