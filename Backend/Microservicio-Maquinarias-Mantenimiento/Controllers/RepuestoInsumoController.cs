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
        public async Task<ActionResult<RepuestoInsumoDto>> GetSoloListadoRepuestosCTRL()
        {
            var registros = await _service.SoloListadoRepuestosSER();

            if (registros == null || !registros.Any())
                return NotFound();
            return Ok(registros);

        }

    }
}
