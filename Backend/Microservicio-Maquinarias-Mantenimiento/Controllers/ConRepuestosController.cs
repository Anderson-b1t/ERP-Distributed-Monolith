using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ConRepuestosController : ControllerBase
    {
        private readonly IConRepuestosService _service;
        public ConRepuestosController(IConRepuestosService ser)
        {
            _service = ser;

        }
        [HttpGet]
        [Route("LstConRep")]
        public async Task<ActionResult<PaginacionRespuesta<ConRepuestosDto>>> GetListConRepuestosCTRL(
            int page = 1,
            int pageSize = 10,
            string searchTerm = "",
            bool filtrarStockBajo = false)
        {
            var respuesta = await _service.PagConRepuestosSER(page, pageSize, searchTerm, filtrarStockBajo);

            if (respuesta.Registros == null || !respuesta.Registros.Any())
                return NotFound("No se encontraron resultados con los filtros aplicados.");

            return Ok(respuesta);
        }

    }
}
