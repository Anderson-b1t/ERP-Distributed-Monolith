using Microsoft.AspNetCore.Mvc;
using Microservicio_Inventarios_Bienes.DTOs;
using Microservicio_Inventarios_Bienes.Services;
using Microsoft.AspNetCore.Authorization;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class BienesController : ControllerBase
    {
        private readonly IBienesService _service;

        public BienesController(IBienesService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IEnumerable<BienesDto>> GetAll()
            => await _service.GetAllAsync();

        [HttpGet("{id}")]
        public async Task<ActionResult<BienesDto>> GetById(int id)
        {
            var bien = await _service.GetByIdAsync(id);
            return Ok(bien);
            // si no existe -> KeyNotFoundException en el service, el middleware devuelve 404
        }

        [HttpPost]
        public async Task<ActionResult> Create(CreateBienesDto dto, int idAlmacen)
        {
            var id = await _service.CreateAsync(dto, idAlmacen);
            return CreatedAtAction(nameof(GetById), new { id }, id);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult> Update(int id, UpdateBienesDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
            // si no existe -> KeyNotFoundException en el service, middleware devuelve 404
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
            // si no existe -> KeyNotFoundException en el service, middleware devuelve 404
        }
    }
}
