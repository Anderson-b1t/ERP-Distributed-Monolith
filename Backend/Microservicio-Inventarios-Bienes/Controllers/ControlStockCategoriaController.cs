using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize] // Protegido con autenticación
    public class ControlStockCategoriaController : ControllerBase
    {
        private readonly IControlStockCategoriaService _service;

        public ControlStockCategoriaController(IControlStockCategoriaService service)
        {
            _service = service;
        }

        // GET: api/ControlStockCategoria
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var registros = await _service.GetAllAsync();
            return Ok(registros);
        }

        // GET: api/ControlStockCategoria/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var registro = await _service.GetByIdAsync(id);
            if (registro == null) return NotFound();
            return Ok(registro);
        }

        // POST: api/ControlStockCategoria
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateControlStockCategoriaDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, new { id });
        }

        // PUT: api/ControlStockCategoria/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateControlStockCategoriaDto dto)
        {
            var updated = await _service.UpdateAsync(id, dto);
            if (!updated) return NotFound();
            return NoContent();
        }

        // DELETE: api/ControlStockCategoria/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }

        [HttpGet("ultima/{idAlmacen}")]
        public async Task<ActionResult<ControlStockCategoriaDto>> GetUltimaPorAlmacen(int idAlmacen)
        {
            var configuracion = await _service.GetUltimaPorAlmacenAsync(idAlmacen);
            if (configuracion == null) return NotFound();
            return Ok(configuracion);
        }

    }
}
