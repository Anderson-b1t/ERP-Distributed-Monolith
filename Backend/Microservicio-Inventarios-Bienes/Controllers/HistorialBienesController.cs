using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.DTOs;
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

        // GET: api/HistorialBienes
        [HttpGet]
        public async Task<IEnumerable<HistorialBienesDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/HistorialBienes/bien/5
        [HttpGet("bien/{idBien}")]
        public async Task<IEnumerable<HistorialBienesDto>> GetByBienId(int idBien)
            => await _service.GetByBienIdAsync(idBien);

        // GET: api/HistorialBienes/rango?fechaInicio=2025-01-01&fechaFin=2025-01-31
        [HttpGet("rango")]
        public async Task<IEnumerable<HistorialBienesDto>> GetByFechaRange(
            [FromQuery] DateTime fechaInicio,
            [FromQuery] DateTime fechaFin)
            => await _service.GetByFechaRangeAsync(fechaInicio, fechaFin);
    }
}
