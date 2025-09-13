using Microsoft.AspNetCore.Mvc;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IService;

namespace Microservicio_Infraestructura.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class LocalController : ControllerBase
    {
        private readonly ILocalService _service;

        public LocalController(ILocalService service)
        {
            _service = service;
        }

        // GET api/local
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET api/local/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null)
                return NotFound(new { message = "Local no encontrado ❌" });

            return Ok(result);
        }

        // POST api/local
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] LocalDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return Ok(new { message = "Local creado correctamente ✅", id });
        }

        // PUT api/local
        [HttpPut]
        public async Task<IActionResult> Update([FromBody] LocalDto dto)
        {
            var updated = await _service.UpdateAsync(dto);
            if (!updated)
                return NotFound(new { message = "No se pudo actualizar el local ❌" });

            return Ok(new { message = "Local actualizado correctamente ✅" });
        }

        // DELETE api/local/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted)
                return NotFound(new { message = "No se pudo eliminar el local ❌" });

            return NoContent(); // 👈 tu middleware convierte 204 en JSON
        }
    }
}
