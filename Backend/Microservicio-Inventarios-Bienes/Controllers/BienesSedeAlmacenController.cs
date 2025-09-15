using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class BienesSedeAlmacenController : ControllerBase
    {
        private readonly IBienesSedeAlmacenService _service;

        public BienesSedeAlmacenController(IBienesSedeAlmacenService service)
        {
            _service = service;
        }

        // GET: api/BienesSedeAlmacen
        [HttpGet]
        public async Task<ActionResult<IEnumerable<BienesSedeAlmacenDto>>> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/BienesSedeAlmacen/5
        [HttpGet("{id}")]
        public async Task<ActionResult<BienesSedeAlmacenDto>> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            if (result == null) return NotFound();
            return Ok(result);
        }

        // GET: api/BienesSedeAlmacen/almacen/3
        [HttpGet("almacen/{idAlmacen}")]
        public async Task<ActionResult<IEnumerable<BienesSedeAlmacenDto>>> GetByAlmacen(int idAlmacen)
        {
            var result = await _service.GetByAlmacenAsync(idAlmacen);
            return Ok(result);
        }

        // POST: api/BienesSedeAlmacen
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateBienesSedeAlmacenDto dto)
        {
            var newId = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id = newId }, newId);
        }

        // PUT: api/BienesSedeAlmacen/5
        [HttpPut("{id}")]
        public async Task<ActionResult> Update(int id, [FromBody] UpdateBienesSedeAlmacenDto dto)
        {
            dto.IdBsa = id;
            var updated = await _service.UpdateAsync(dto);
            if (!updated) return NotFound();
            return NoContent();
        }

        // DELETE: api/BienesSedeAlmacen/5
        [HttpDelete("{id}")]
        public async Task<ActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }
    }
}
