using Microsoft.AspNetCore.Mvc;
using Microservicio_Infraestructura.IService; // 👈 usa la interfaz
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.Logg_ResponseHandler;

namespace Microservicio_Infraestructura.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SedeController : ControllerBase
    {
        private readonly ISedeService _service; // 👈 interfaz, no clase

        public SedeController(ISedeService service) // 👈 interfaz aquí también
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var data = await _service.GetAllAsync();
            return ResponseHandler.Success(data);
        }

        // GET: api/Sede/PorTipo/1
        [HttpGet("PorTipo/{idTipo}")]
        public async Task<IActionResult> GetByTipo(int idTipo)
        {
            var sedes = await _service.GetByTipoSedeAsync(idTipo);
            return Ok(sedes);
        }


        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var sede = await _service.GetByIdAsync(id);
            if (sede == null)
                return ResponseHandler.NotFound("Sede no encontrada");

            return ResponseHandler.Success(sede);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] SedeDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return ResponseHandler.Created(new { id }, "Sede creada correctamente ✅");
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] SedeDto dto)
        {
            dto.IdSede = id;
            var updated = await _service.UpdateAsync(dto);

            if (!updated)
                return ResponseHandler.NotFound("Sede no encontrada para actualizar");

            return ResponseHandler.Success(dto, "Sede actualizada correctamente ✅");
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);

            if (!deleted)
                return ResponseHandler.NotFound("Sede no encontrada para eliminar");

            return NoContent();
        }


        [HttpGet("with-tipo")]
        public async Task<ActionResult<IEnumerable<SedeDto>>> GetSedesWithTipo()
        {
            var sedes = await _service.GetSedesWithTipoAsync();
            return Ok(sedes);
        }

        [HttpGet("por-almacen/{idAlmacen}")]
        public async Task<ActionResult<SedeDto>> GetByAlmacen(int idAlmacen)
        {
            var sede = await _service.GetByAlmacenIdAsync(idAlmacen);
            if (sede == null)
                return NotFound(new { message = "No se encontró la sede para este almacén" });

            return Ok(sede);
        }

    }
}
