using Microsoft.AspNetCore.Mvc;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class RecepcionBienesCampamentoController : ControllerBase
    {
        private readonly IRecepcionBienesCampamentoService _service;

        public RecepcionBienesCampamentoController(IRecepcionBienesCampamentoService service)
        {
            _service = service;
        }

        // 1️⃣ Obtener todas las recepciones pendientes de un almacén
        [HttpGet("pendientes/{idAlmacen}")]
        public async Task<IActionResult> GetPendientes(int idAlmacen)
        {
            var pendientes = await _service.GetPendientesAsync(idAlmacen);
            return Ok(pendientes);
        }

        // 2️⃣ Confirmar recepción de un bien
        [HttpPost("confirmar")]
        public async Task<IActionResult> Confirmar([FromBody] ConfirmarRecepcionDto dto)
        {
            // Aquí podrías tomar el usuario logueado desde el token JWT
            var usuario = User.Identity?.Name ?? "sistema";

            var resultado = await _service.ConfirmarAsync(dto, usuario);

            if (!resultado)
                return BadRequest("No se pudo confirmar la recepción (ya confirmada o inexistente).");

            return Ok(new { success = true, message = "Recepción confirmada correctamente." });
        }
    }
}
