using Microsoft.AspNetCore.Mvc;
using Microservicio_Infraestructura.Service;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.Logg_ResponseHandler;

namespace Microservicio_Infraestructura.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SedeController : ControllerBase
    {
        private readonly SedeService _service;

        public SedeController(SedeService service)
        {
            _service = service;
        }

        // GET: api/Sede
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var data = await _service.GetAllAsync();
            return ResponseHandler.Success(data);
        }

        // GET: api/Sede/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var sede = await _service.GetByIdAsync(id);
            if (sede == null)
                return ResponseHandler.NotFound("Sede no encontrada");

            return ResponseHandler.Success(sede);
        }

        // POST: api/Sede
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] SedeDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return ResponseHandler.Created(new { id }, "Sede creada correctamente ✅");
        }

        // PUT: api/Sede/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] SedeDto dto)
        {
            dto.Id_Sede = id;
            var updated = await _service.UpdateAsync(dto);

            if (!updated)
                return ResponseHandler.NotFound("Sede no encontrada para actualizar");

            return ResponseHandler.Success(dto, "Sede actualizada correctamente ✅");
        }

        // DELETE: api/Sede/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);

            if (!deleted)
                return ResponseHandler.NotFound("Sede no encontrada para eliminar");

            // Aquí tu middleware ResponseFormatting transformará el 204 en JSON
            return NoContent();
        }
    }
}
