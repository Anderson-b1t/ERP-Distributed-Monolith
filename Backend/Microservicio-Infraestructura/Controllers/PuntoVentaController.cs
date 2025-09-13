using Microsoft.AspNetCore.Mvc;
using Microservicio_Infraestructura.IService;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.Logg_ResponseHandler;

namespace Microservicio_Infraestructura.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PuntoVentaController : ControllerBase
    {
        private readonly IPuntoVentaService _service;

        public PuntoVentaController(IPuntoVentaService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _service.GetAllAsync();
            return ResponseHandler.Success(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var pv = await _service.GetByIdAsync(id);
            if (pv == null)
                return ResponseHandler.NotFound($"Punto de venta con ID {id} no encontrado");

            return ResponseHandler.Success(pv);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] PuntoVentaDto dto)
        {
            if (!ModelState.IsValid)
                return ResponseHandler.BadRequest("Datos inválidos", ModelState);

            var id = await _service.CreateAsync(dto);
            return ResponseHandler.Created(new { id });
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] PuntoVentaDto dto)
        {
            if (!ModelState.IsValid)
                return ResponseHandler.BadRequest("Datos inválidos", ModelState);

            dto.Id_Pv = id; // asegúrate que tu DTO tenga esta propiedad
            var updated = await _service.UpdateAsync(dto);

            if (!updated)
                return ResponseHandler.NotFound($"Punto de venta con ID {id} no encontrado");

            return ResponseHandler.Success(dto, "Punto de venta actualizado correctamente ✅");
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted)
                return ResponseHandler.NotFound($"Punto de venta con ID {id} no encontrado");

            return ResponseHandler.Success(message: "Punto de venta eliminado correctamente ✅");
        }
    }
}
