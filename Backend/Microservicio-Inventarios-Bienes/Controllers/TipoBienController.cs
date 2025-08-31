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
    public class TipoBienController : ControllerBase
    {
        private readonly ITipoBienService _service;

        public TipoBienController(ITipoBienService service)
        {
            _service = service;
        }

        // GET: api/TipoBien
        [HttpGet]
        public async Task<IEnumerable<TipoBienDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/TipoBien/5
        [HttpGet("{id}")]
        public async Task<TipoBienDto?> GetById(int id)
            => await _service.GetByIdAsync(id);


        // POST: api/TipoBien
        [HttpPost]
        public async Task<int> Create([FromBody] CreateTipoBienDto dto)
            => await _service.CreateAsync(dto);

        // PUT: api/TipoBien/5
        [HttpPut("{id}")]
        public async Task Update(int id, [FromBody] UpdateTipoBienDto dto)
            => await _service.UpdateAsync(id, dto);

        // DELETE: api/TipoBien/5
        [HttpDelete("{id}")]
        public async Task Delete(int id)
            => await _service.DeleteAsync(id);
    }
}
