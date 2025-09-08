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
        public async Task<IEnumerable<AsignarBienDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/AsignarBien/5
        [HttpGet("{id}")]
        public async Task<ActionResult<AsignarBienDto>> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            return Ok(result);
            // ❌ si es null, el service lanza KeyNotFoundException → middleware devuelve 404 con JSON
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
            await _service.UpdateAsync(id, dto);
            return NoContent();
            // ❌ si no existe, el service lanza KeyNotFoundException → middleware responde 404
        }

        // DELETE: api/AsignarBien/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
            // ❌ si no existe, el service lanza KeyNotFoundException → middleware responde 404
        }
    }
}
