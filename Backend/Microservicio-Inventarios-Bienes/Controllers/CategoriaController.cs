using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.DTOs;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CategoriaController : ControllerBase
    {
        private readonly ICategoriaService _service;

        public CategoriaController(ICategoriaService service)
        {
            _service = service;
        }

        // GET: api/Categoria
        [HttpGet]
        public async Task<IEnumerable<CategoriaDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/Categoria/5
        [HttpGet("{id}")]
        public async Task<ActionResult<CategoriaDto>> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            return Ok(result);
            // si no existe, el service lanza KeyNotFoundException -> middleware responde 404
        }

        // POST: api/Categoria
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateCategoriaDto dto)
        {
            var newId = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = newId }, newId);
        }

        // PUT: api/Categoria/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateCategoriaDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
            // si no existe -> KeyNotFoundException -> middleware responde 404
        }

        // DELETE: api/Categoria/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
            // si no existe -> KeyNotFoundException -> middleware responde 404
        }
    }
}
