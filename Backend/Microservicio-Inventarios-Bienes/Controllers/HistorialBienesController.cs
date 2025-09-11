using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.DTOs;
using Microservicio_Inventarios_Bienes.Service;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class HistorialBienesController : ControllerBase
    {
        private readonly IHistorialBienesService _service;

        public HistorialBienesController(IHistorialBienesService service)
        {
            _service = service;
        }

        // 🔹 GET: api/HistorialBienes
        [HttpGet]
        public async Task<IEnumerable<HistorialBienesDto>> GetAll()
            => await _service.GetAllAsync();

        // 🔹 GET: api/HistorialBienes/bien/5
        [HttpGet("bien/{idBien}")]
        public async Task<IEnumerable<HistorialBienesDto>> GetByBienId(int idBien)
            => await _service.GetByBienIdAsync(idBien);
        // ⚡ Si no hay registros, el service puede devolver lista vacía
        // ⚡ Si el bien no existe → el service lanza KeyNotFoundException → middleware devuelve 404 JSON

        // 🔹 GET: api/HistorialBienes/rango?fechaInicio=2025-01-01&fechaFin=2025-01-31
        [HttpGet("rango")]
        public async Task<IEnumerable<HistorialBienesDto>> GetByFechaRange(
            [FromQuery] DateTime fechaInicio,
            [FromQuery] DateTime fechaFin)
            => await _service.GetByFechaRangeAsync(fechaInicio, fechaFin);
        // ⚡ Si fechas son inválidas → el service lanza ArgumentException → middleware devuelve 400 JSON

        [HttpGet("paginado")]
        public async Task<IActionResult> GetPaginado(
        int page = 1, int pageSize = 10,
        string? searchTerm = null,
        string? operacion = null,
        DateTime? fechaInicio = null,
        DateTime? fechaFin = null)
        {
            var (registros, total) = await _service.GetPaginadoAsync(
                page, pageSize, searchTerm, operacion, fechaInicio, fechaFin
            );

            return Ok(new { registros, total });
        }



    }
}
