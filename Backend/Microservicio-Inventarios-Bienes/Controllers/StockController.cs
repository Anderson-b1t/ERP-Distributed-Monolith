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
    public class StockController : ControllerBase
    {
        private readonly IStockService _service;

        public StockController(IStockService service)
        {
            _service = service;
        }

        // GET: api/Stock
        [HttpGet]
        public async Task<IEnumerable<StockDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/Stock/5
        [HttpGet("{id}")]
        public async Task<StockDto?> GetById(int id)
            => await _service.GetByIdAsync(id);


        // GET: api/Stock/bien/21
        [HttpGet("bien/{idBien}")]
        public async Task<ActionResult<StockDto?>> GetByBienId(int idBien)
        {
            var stock = await _service.GetByBienIdAsync(idBien);
            if (stock == null)
                return NotFound(new { mensaje = "No existe stock para este bien" });

            return Ok(stock);
        }


        // POST: api/Stock
        [HttpPost]
        public async Task<int> Create([FromBody] CreateStockDto dto)
            => await _service.CreateAsync(dto);

        // PUT: api/Stock/5

        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCantidad(int id, [FromBody] UpdateStockDto dto)
        {
            var usuario = User.Identity?.Name ?? "Desconocido";
            var result = await _service.UpdateStockAsync(id, dto,usuario);
            if (!result)
                return NotFound(new { message = "No se encontró el stock a actualizar" });

            return Ok(new { message = "✅ Cantidad actualizada correctamente" });
        }


        // DELETE: api/Stock/5
        [HttpDelete("{id}")]
        public async Task Delete(int id)
            => await _service.DeleteAsync(id);
    }
}
