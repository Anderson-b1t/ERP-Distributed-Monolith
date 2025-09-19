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
        public async Task<IActionResult> Update(int id, [FromBody] UpdateBienesSedeAlmacenDto dto)
        {
            if (id != dto.IdBsa)
                return BadRequest("El id no coincide con el DTO");

            // 👇 aquí capturas el usuario logeado
            var usuario = User.Identity?.Name ?? "Sistema";

            var actualizado = await _service.UpdateAsync(dto, usuario);

            if (!actualizado)
                return NotFound("No se pudo actualizar la asignación");

            return Ok("Actualización exitosa");
        }

       
        // DELETE: api/BienesSedeAlmacen/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var usuario = User.Identity?.Name ?? "Sistema"; // 👈 capturado del login

            var eliminado = await _service.DeleteAsync(id, usuario);

            if (!eliminado)
                return NotFound("No se pudo eliminar la asignación");

            return Ok("Asignación eliminada correctamente");
        }


        [HttpGet("paged")]
        public async Task<ActionResult<PagedResult<BienesSedeAlmacenDto>>> GetPaged(
    [FromQuery] string? search,
    [FromQuery] int? idAlmacen,
    [FromQuery] DateTime? fechaInicio,
    [FromQuery] DateTime? fechaFin,
    [FromQuery] int page = 1,
    [FromQuery] int pageSize = 10)
        {
            var result = await _service.GetPagedAsync(search, idAlmacen, fechaInicio, fechaFin, page, pageSize);
            return Ok(result);
        }

        [HttpGet("pagedConfirmacion")]
        public async Task<ActionResult<PagedResult<BienesSedeAlmacenDto>>> GetPGetPagedConfirmadosAsyncaged(
 [FromQuery] string? search,
 [FromQuery] int? idAlmacen,
 [FromQuery] DateTime? fechaInicio,
 [FromQuery] DateTime? fechaFin,
 [FromQuery] int page = 1,
 [FromQuery] int pageSize = 10)
        {
            var result = await _service.GetPagedConfirmadosAsync(search, idAlmacen, fechaInicio, fechaFin, page, pageSize);
            return Ok(result);
        }




        

    }


}
