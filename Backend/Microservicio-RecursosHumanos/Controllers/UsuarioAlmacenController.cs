using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microservicio_RecursosHumanos.Dtos;
using Microsoft.AspNetCore.Authorization;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UsuarioAlmacenController : ControllerBase
    {
        private readonly IUsuarioAlmacenService _service;

        public UsuarioAlmacenController(IUsuarioAlmacenService service)
        {
            _service = service;
        }

        [HttpPost]
        public async Task<IActionResult> CrearAsignacion([FromBody] CrearUsuarioAlmacenRequest request)
        {
            var id = await _service.CrearAsignacionAsync(request.IdUsuario, request.IdAlmacen);
            return Ok(new { Id = id });
        }

        // 🔹 Obtener almacén asignado a un usuario
        [HttpGet("{idUsuario}")]
        public async Task<IActionResult> ObtenerAlmacen(int idUsuario)
        {
            var idAlmacen = await _service.ObtenerAlmacenPorUsuarioAsync(idUsuario);
            if (idAlmacen == null)
                return NotFound("No se encontró un almacén asignado para el usuario.");

            return Ok(new { IdAlmacen = idAlmacen });
        }

        // 🔹 Actualizar almacén de un usuario
        [HttpPut("{idUsuario}")]
        public async Task<IActionResult> ActualizarAlmacen(int idUsuario, [FromBody] ActualizarUsuarioAlmacenRequest request)
        {
            var actualizado = await _service.ActualizarAlmacenAsync(idUsuario, request.IdAlmacen);
            if (!actualizado)
                return BadRequest("No se pudo actualizar el almacén del usuario.");

            return Ok("Actualización exitosa");
        }


    }
}
