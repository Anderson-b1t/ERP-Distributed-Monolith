using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class RepuestoInsumoController : ControllerBase
    {
        private readonly IRepuestoInsumoService _service;
        public RepuestoInsumoController(IRepuestoInsumoService ser)
        {
            _service = ser;

        }
        [HttpGet]
        [Route("pagRepuestoInsumo")]
        public async Task<ActionResult<PagRespuestaDto<RepuestoInsumoDto>>> GetPagRepuestoInsumoCTRL(
            int page = 1,
            int pageSize = 5,
            string searchTerm = "")
        {
            var respuesta = await _service.PagRepuestoInsumoSER(page, pageSize, searchTerm);

            if (respuesta.Registros == null || !respuesta.Registros.Any())
            {
                // devolver objeto válido vacío
                return Ok(new PagRespuestaDto<RepuestoInsumoDto>
                {
                    Registros = new List<RepuestoInsumoDto>(),
                    Total = 0
                });
            }

            return Ok(respuesta);
        }
        [HttpGet]
        public async Task<ActionResult<IEnumerable<RepuestoInsumoDto>>> GetSoloListadoRepuestosCTRL()
        {
            var registros = await _service.SoloListadoRepuestosSER();
            return Ok(registros ?? new List<RepuestoInsumoDto>());
        }

        [HttpPost]
        public async Task<ActionResult<int>> CreateRepuestoCTRL([FromBody] RegistroRepuestoDto dto)
        {
            var user = User.Identity?.Name ?? "Desconocido";
            var newId = await _service.CreateRepuestoSER(dto, user);
            return newId;
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<RegistroRepuestoDto>> GetRepuestoByIdCTRL(int id)
        {
            // ✅ 400 - ID inválido
            if (id <= 0)
                return BadRequest("El ID debe ser mayor que cero.");

            var Repuesto = await _service.GetRepuestoByIdSER(id);

            // ✅ 404 - No existe el registro
            if (Repuesto == null)
                return NotFound($"No se encontró combustible con ID {id}");

            // ✅ 200 - OK con datos
            return Ok(Repuesto);
        }


        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateRepuestoCTRL(int id, [FromBody] RegistroRepuestoDto dto)
        {
            if (id <= 0)
                return BadRequest();

            if (dto == null)
                return BadRequest();

            var user = User.Identity?.Name ?? "Desconocido";

            var actualizado = await _service.UpdateRepuestoSER(id, dto, user);

            if (!actualizado)
                return NotFound();


            return Ok();


        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteRepuestoCTRL(int id)
        {
            var usuario = User.Identity?.Name ?? "Desconocido";

            var deleted = await _service.DeleteRepuestoSER(id, usuario);

            if (deleted)
                return Ok();

            return NotFound();
        }

    }
}
