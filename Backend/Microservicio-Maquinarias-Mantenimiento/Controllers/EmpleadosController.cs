using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EmpleadosController : ControllerBase
    {
        private readonly IEmpleadosService _service;
        public EmpleadosController(IEmpleadosService ser)
        {
            _service = ser;

        }
        [HttpGet]
        public async Task<ActionResult<EmpleadosDto>> GetSoloListadoEmpleadosCTRL()
        {
            var registros = await _service.SoloListadoEmpleadosSER();

            if (registros == null || !registros.Any())
                return NotFound();
            return Ok(registros);

        }
    }
}
