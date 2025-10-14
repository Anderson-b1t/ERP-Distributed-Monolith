using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MantenimientoController : ControllerBase
    {
        private readonly IMantenimientoService _service;
        public MantenimientoController(IMantenimientoService ser)
        {
            _service = ser;

        }

        [HttpGet]
        public async Task<ActionResult<PagRespuestaDto<MantenimientoDto>>> GetMantenimientosFiltradosPaginadosCTRL(
        int page = 1,int pageSize = 5,string searchTerm = "", DateTime? fechaInicio=null, DateTime? fechaFin=null)
        {      
            var respuesta = await _service.GetMantenimientosFiltradosPaginadosSER(page, pageSize, searchTerm,fechaInicio,fechaFin);


            if (respuesta.Registros == null || !respuesta.Registros.Any())
            {
                // devolver objeto válido vacío
                return Ok(new PagRespuestaDto<MantenimientoDto>
                {
                    Registros = new List<MantenimientoDto>(),
                    Total = 0
                });
            }

            return Ok(respuesta);
        }

        [HttpPost]
        public async Task<ActionResult<int>> CreateMantenimientoCTRL([FromBody] RegistroMantenimientoDto dto)
        {
            var user = User.Identity?.Name ?? "Desconocido";
            var newId = await _service.CreateRegMantenimientoSER(dto, user);
            return newId;
        }

        [HttpGet("exportar")]
        public async Task<ActionResult<IEnumerable<MantenimientoDto>>> GetMantenimientosFiltradosParaExportar(
            string searchTerm = "",
            DateTime? fechaInicio = null,
            DateTime? fechaFin = null)
        {
            var registros = await _service.GetMantenimientosFiltradosParaExportarSER(searchTerm, fechaInicio, fechaFin);
            return Ok(registros);
        }

    }
}
