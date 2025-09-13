using Microsoft.AspNetCore.Mvc;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.Service;

namespace Microservicio_Infraestructura.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class TipoSedeController : ControllerBase
    {
        private readonly TipoSedeService _service;

        public TipoSedeController(TipoSedeService service)
        {
            _service = service;
        }

        // GET: api/TipoSede
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var tipos = await _service.GetAllAsync();
            return Ok(tipos);
        }

        // GET: api/TipoSede/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var tipo = await _service.GetByIdAsync(id);
            if (tipo == null)
                return NotFound("Tipo de sede no encontrado");

            return Ok(tipo);
        }

        // POST: api/TipoSede
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] TipoSedeDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/TipoSede/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] TipoSedeDto dto)
        {
            dto.Id_Tipo_Sede = id;
            var updated = await _service.UpdateAsync(dto);
            if (!updated)
                return NotFound("No se pudo actualizar el tipo de sede");

            return Ok(dto);
        }

        // DELETE: api/TipoSede/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted)
                return NotFound("No se pudo eliminar el tipo de sede");

            return NoContent();
        }
    }
}
