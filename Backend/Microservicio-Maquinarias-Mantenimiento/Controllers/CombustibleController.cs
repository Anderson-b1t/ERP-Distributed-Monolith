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
        public async Task<ActionResult<IEnumerable<CombustibleDto>>> GetSoloListadoCTRL()
        {
            var registros = await _service.SoloListadoCombustibleSER();

            // Devuelve [] en lugar de 404 si no hay elementos
            return Ok(registros ?? new List<CombustibleDto>());
        }


        [HttpPost]
        public async Task<ActionResult<int>> CreateRegistroConCombustibleCTRL([FromBody] RegConCombustibleDto dto)
        {
            var user = User.Identity?.Name ?? "Desconocido";
            var newId = await _service.CreateRegConCombustibleSER(dto, user);
            return newId;
        }



        [HttpGet]
        public async Task<ActionResult<PagRespuestaDto<ConCombustibleDto>>> GetPagConCombustibleCTRL(
        int page = 1, int pageSize = 5, string searchTerm = "", DateTime? fechaInicio = null, DateTime? fechaFin = null)
        {
            var respuesta = await _service.PagConCombustibleSER(page, pageSize, searchTerm, fechaInicio, fechaFin);


            if (respuesta.Registros == null || !respuesta.Registros.Any())
            {
                // devolver objeto válido vacío
                return Ok(new PagRespuestaDto<ConCombustibleDto>
                {
                    Registros = new List<ConCombustibleDto>(),
                    Total = 0
                });
            }

            return Ok(respuesta);
        }

        [HttpGet("exportar")]
        public async Task<ActionResult<IEnumerable<ConCombustibleDto>>> GetConCombustibleFiltradosParaExportarCTRL(
        string searchTerm = "",
        DateTime? fechaInicio = null,
        DateTime? fechaFin = null)
        {
            var registros = await _service.GetConCombustibleFiltradosParaExportarSER(searchTerm, fechaInicio, fechaFin);
            return Ok(registros);
        }

    }
}
