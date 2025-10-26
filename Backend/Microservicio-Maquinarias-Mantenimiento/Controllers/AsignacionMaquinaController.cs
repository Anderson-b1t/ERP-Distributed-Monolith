using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]

    public class AsignacionMaquinaController : ControllerBase
    {

        private readonly IAsignacionMaquinaService _service;
        public AsignacionMaquinaController(IAsignacionMaquinaService ser)
        {
            _service = ser;

        }
        [HttpGet]
        public async Task<ActionResult<PagRespuestaDto<HistorialAsignacionDto>>> GetPagHistorialAsignacionCTRL(
        int page = 1, int pageSize = 5, string searchTerm = "", DateTime? fechaInicio = null, DateTime? fechaFin = null)
        {
            var respuesta = await _service.GetPagHistorialAsignacionSER(page, pageSize, searchTerm, fechaInicio, fechaFin);


            if (respuesta.Registros == null || !respuesta.Registros.Any())
            {
                // devolver objeto válido vacío
                return Ok(new PagRespuestaDto<HistorialAsignacionDto>
                {
                    Registros = new List<HistorialAsignacionDto>(),
                    Total = 0
                });
            }

            return Ok(respuesta);
        }

        [HttpGet("exportar")]
        public async Task<ActionResult<IEnumerable<HistorialAsignacionDto>>> GetHistorialAsignacionFiltradosParaExportarCTRL(
        string searchTerm = "",
        DateTime? fechaInicio = null,
        DateTime? fechaFin = null)
        {
            var registros = await _service.GetHistorialAsignacionFiltradosParaExportarSER(searchTerm, fechaInicio, fechaFin);
            return Ok(registros);
        }


        [HttpGet("listAlmacen")]
        public async Task<ActionResult<IEnumerable<AlmacenDto>>> GetListAlmacenCTRL()
        {
            var registros = await _service.GetListAlmacenSER();
            if (registros == null || !registros.Any())
                return NotFound();
            return Ok(registros);


        }

        [HttpPost]
        public async Task<ActionResult<int>> CreateAsignacionMaquinaCTRL([FromBody] CrearAsignarMaquinaDto dto)
        {
            var user = User.Identity?.Name ?? "Desconocido";
            var newId = await _service.CreateAsignacionMaquinaSER(dto, user);
            return newId;
        }

    }
}
