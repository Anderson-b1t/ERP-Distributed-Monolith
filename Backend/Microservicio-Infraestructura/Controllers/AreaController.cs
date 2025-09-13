using Microsoft.AspNetCore.Mvc;
using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IService;
using Microservicio_Infraestructura.Logg_ResponseHandler;

namespace Microservicio_Infraestructura.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AreaController : ControllerBase
    {
        private readonly IAreaService _areaService;

        public AreaController(IAreaService areaService)
        {
            _areaService = areaService;
        }

        // ✅ Obtener todas las áreas
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _areaService.GetAllAsync();
            return ResponseHandler.Success(result, "Lista de áreas obtenida correctamente ✅");
        }

        // ✅ Obtener un área por ID
        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _areaService.GetByIdAsync(id);
            if (result == null)
                return ResponseHandler.NotFound($"No se encontró el área con ID {id} ❌");

            return ResponseHandler.Success(result, "Área encontrada ✅");
        }

        // ✅ Crear nueva área
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] AreaDto areaDto)
        {
            if (!ModelState.IsValid)
                return ResponseHandler.BadRequest("Datos inválidos ❌", ModelState);

            var id = await _areaService.CreateAsync(areaDto);
            return ResponseHandler.Created(new { id }, "Área creada correctamente ✅");
        }

        // ✅ Actualizar área
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] AreaDto areaDto)
        {
            if (id != areaDto.Id_Area)
                return ResponseHandler.BadRequest("El ID del área no coincide ❌");

            var updated = await _areaService.UpdateAsync(areaDto);
            if (!updated)
                return ResponseHandler.NotFound($"No se encontró el área con ID {id} ❌");

            return ResponseHandler.Success(null, "Área actualizada correctamente ✅");
        }

        // ✅ Eliminar área
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _areaService.DeleteAsync(id);
            if (!deleted)
                return ResponseHandler.NotFound($"No se encontró el área con ID {id} ❌");

            // 👇 tu middleware ya formatea el 204 como "Registro eliminado correctamente ✅"
            return NoContent();
        }
    }
}
