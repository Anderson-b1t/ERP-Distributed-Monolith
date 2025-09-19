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
        public async Task<ActionResult<CombustibleDto>> getSoloListadoCTRL() {
            var registros = await _service.SoloListadoCombustibleSER();

            if (registros == null || !registros.Any())
                return NotFound();
            return Ok(registros);

        }

        [HttpPost]
        [Route("regConCombustible")]
        public async Task<ActionResult<int>> CreateMaquinariaCTRL([FromBody] RegConCombustibleDto dto)
        {
            var user = User.Identity?.Name ?? "Desconocido";
            var newId = await _service.CreateRegConCombustibleSER(dto, user);
            return newId;
        }


    }
}
