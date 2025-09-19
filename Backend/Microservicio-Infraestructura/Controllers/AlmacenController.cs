using Microsoft.AspNetCore.Mvc;
using Microservicio_Infraestructura.IService;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.Logg_ResponseHandler;

namespace Microservicio_Infraestructura.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AlmacenController : ControllerBase
    {
        private readonly IAlmacenService _almacenService;

        public AlmacenController(IAlmacenService almacenService)
        {
            _almacenService = almacenService;
        }

        // 🔹 GET: api/Almacen
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var data = await _almacenService.GetAllAsync();
            return ResponseHandler.Success(data);
        }

        // 🔹 GET: api/Almacen/5
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var almacen = await _almacenService.GetByIdAsync(id);
            if (almacen == null)
                return ResponseHandler.NotFound();

            return ResponseHandler.Success(almacen);
        }

        // 🔹 POST: api/Almacen
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] AlmacenDto almacen)
        {
            if (!ModelState.IsValid)
                return ResponseHandler.BadRequest(errors: ModelState);

            var newId = await _almacenService.CreateAsync(almacen);
            almacen.Id_Almacen = newId;

            return ResponseHandler.Created(almacen);
        }

        // 🔹 PUT: api/Almacen/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] AlmacenDto almacen)
        {
            if (id != almacen.Id_Almacen)
                return ResponseHandler.BadRequest("El ID no coincide ❌");

            var updated = await _almacenService.UpdateAsync(almacen);
            if (!updated)
                return ResponseHandler.NotFound();

            return ResponseHandler.Success(almacen);
        }

        // 🔹 DELETE: api/Almacen/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _almacenService.DeleteAsync(id);
            if (!deleted)
                return ResponseHandler.NotFound();

            // ⚡ Aquí devolvemos 204, pero tu middleware lo convierte a JSON con 200 ✅
            return NoContent();
        }

        [HttpGet("almacenesCampamentos")]
        public async Task<IActionResult> GetAlmacenesCampamentos()
        {
            var result = await _almacenService.GetAlmacenesCampamentosAsync();
            return Ok(result);
        }
    }
}
