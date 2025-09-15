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

        public async Task<ActionResult<PaginacionRespuesta<ConCombustibleDto>>> GetListConCombustibleCTRL(
            int page = 1,
            int pageSize = 10,
            string searchTerm = "",
            bool filtrarStockBajo = false)
        {
            var respuesta = await _service.PagCombustibleSER(page, pageSize, searchTerm);

            if (respuesta.Registros == null || !respuesta.Registros.Any())
                return NotFound("No se encontraron resultados con los filtros aplicados.");

            return Ok(respuesta);
        }


    }
}
