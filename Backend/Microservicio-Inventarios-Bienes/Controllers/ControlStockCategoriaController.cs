using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // Protegido con autenticación
    public class ControlStockCategoriaController : ControllerBase
    {
        private readonly IControlStockCategoriaService _service;

        public ControlStockCategoriaController(IControlStockCategoriaService service)
        {
            _service = service;
        }

        // GET: api/ControlStockCategoria
        [HttpGet]
        public async Task<ActionResult<IEnumerable<ControlStockCategoriaDto>>> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/ControlStockCategoria/5
        [HttpGet("{id}")]
        public async Task<ActionResult<ControlStockCategoriaDto>> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null)
                return NotFound(new { message = $"No se encontró ControlStockCategoria con Id {id}" });

            return Ok(result);
        }

        // POST: api/ControlStockCategoria
        [HttpPost]
        public async Task<ActionResult> Create([FromBody] CreateControlStockCategoriaDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/ControlStockCategoria/5
        [HttpPut("{id}")]
        public async Task<ActionResult> Update(int id, [FromBody] UpdateControlStockCategoriaDto dto)
        {
            if (id != dto.IdControlStock)
                return BadRequest(new { message = "El Id de la URL no coincide con el del cuerpo." });

            var rows = await _service.UpdateAsync(dto);
            if (rows == 0)
                return NotFound(new { message = $"No se pudo actualizar. No existe el Id {id}" });

            return NoContent();
        }

        // DELETE: api/ControlStockCategoria/5
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var rows = await _service.DeleteAsync(id);
            if (rows == 0)
                return NotFound(new { message = $"No se encontró ControlStockCategoria con Id {id}" });

            return NoContent();
        }
    }
}
