using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class StockHistorialController : ControllerBase
    {
        private readonly IStockHistorialService _service;

        public StockHistorialController(IStockHistorialService service)
        {
            _service = service;
        }

        // ✅ GET: api/StockHistorial
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var historial = await _service.GetAllAsync();
            return Ok(historial);
        }

        // ✅ GET: api/StockHistorial/5
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var historial = await _service.GetByIdAsync(id);
            if (historial == null)
                return NotFound(new { message = $"No se encontró historial con Id {id}" });

            return Ok(historial);
        }

        // ✅ POST: api/StockHistorial
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] StockHistorialDto dto)
        {
            if (dto == null)
                return BadRequest(new { message = "Los datos del historial son requeridos" });

            var id = await _service.InsertAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }
    }
}
