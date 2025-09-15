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
            int pageSize = 10,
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


    }
}
