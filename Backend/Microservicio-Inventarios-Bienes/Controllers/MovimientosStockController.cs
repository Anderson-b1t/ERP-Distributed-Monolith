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
    public class MovimientosStockController : ControllerBase
    {
        private readonly IMovimientosStockService _service;

        public MovimientosStockController(IMovimientosStockService service)
        {
            _service = service;
        }

        // GET: api/MovimientosStock
        [HttpGet]
        public async Task<IEnumerable<MovimientosStockDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/MovimientosStock/5
        [HttpGet("{id}")]
        public async Task<MovimientosStockDto?> GetById(int id)
            => await _service.GetByIdAsync(id);

        // POST: api/MovimientosStock
        [HttpPost]
        public async Task<int> Create([FromBody] CreateMovimientosStockDto dto)
            => await _service.CreateAsync(dto);

        // PUT: api/MovimientosStock/5
        [HttpPut("{id}")]
        public async Task Update(int id, [FromBody] UpdateMovimientosStockDto dto)
            => await _service.UpdateAsync(id, dto);

        // DELETE: api/MovimientosStock/5
        [HttpDelete("{id}")]
        public async Task Delete(int id)
            => await _service.DeleteAsync(id);
    }
}
