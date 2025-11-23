using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class CombustibleController : ControllerBase
    {
        private readonly ICombustibleService _service;
        public CombustibleController(ICombustibleService ser)
        {
            _service = ser;

        }
        [HttpGet]
        [Route("pagCombustible")]

        public async Task<ActionResult<PagRespuestaDto<CombustibleDto>>> GetPagCombustibleCTRL(
            int page = 1,
            int pageSize = 5,
            string searchTerm = "")
        {
            var respuesta = await _service.PagCombustibleSER(page, pageSize, searchTerm);


            if (respuesta.Registros == null || !respuesta.Registros.Any())
            {
                // devolver objeto válido vacío
                return Ok(new PagRespuestaDto<CombustibleDto>
                {
                    Registros = new List<CombustibleDto>(),
                    Total = 0
                });
            }

            return Ok(respuesta);
        }

        [HttpGet]
        [Route("soloCombustible")]
        public async Task<ActionResult<IEnumerable<CombustibleDto>>> GetSoloListadoCTRL()
        {
            var registros = await _service.SoloListadoCombustibleSER();

            // Devuelve [] en lugar de 404 si no hay elementos
            return Ok(registros ?? new List<CombustibleDto>());
        }

        [HttpPost]
        public async Task<ActionResult<int>> CreateCombustibleCTRL([FromBody] RegistroCombustibleDto dto)
        {
            var user = User.Identity?.Name ?? "Desconocido";
            var newId = await _service.CreateCombustibleSER(dto, user);
            return newId;
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<RegistroCombustibleDto>> GetCombustibleByIdCTRL(int id)
        {
            // ✅ 400 - ID inválido
            if (id <= 0)
                return BadRequest("El ID debe ser mayor que cero.");

            var combustible = await _service.GetCombustibleByIdSER(id);

            // ✅ 404 - No existe el registro
            if (combustible == null)
                return NotFound($"No se encontró combustible con ID {id}");

            // ✅ 200 - OK con datos
            return Ok(combustible);
        }


        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateCombustibleCTRL(int id, [FromBody] RegistroCombustibleDto dto)
        {
            if (id <= 0)
                return BadRequest();

            if (dto == null)
                return BadRequest();

            var user = User.Identity?.Name ?? "Desconocido";
          
            var actualizado = await _service.UpdateCombustibleSER(id, dto, user);

            if (!actualizado)
                return NotFound();


            return Ok();
            
  
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteCombsutibleCTRL(int id)
        {
            var usuario = User.Identity?.Name ?? "Desconocido";

            var deleted = await _service.DeleteCombustibleSER(id, usuario);

            if (deleted)
                return Ok();

            return NotFound();
        }





    }
}
