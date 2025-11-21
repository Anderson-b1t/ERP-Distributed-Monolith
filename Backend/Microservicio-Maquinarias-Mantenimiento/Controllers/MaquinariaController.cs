using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MaquinariaController : ControllerBase
    {
 
        private readonly IMaquinariaService _service;
        public MaquinariaController(IMaquinariaService ser)
        {
            _service = ser;

        }


        [HttpGet]
        [Route("ListMaquina")]
        public async Task<ActionResult<MaquinariaDto>> ListadoMaquinariasctr()


        {
            var registros = await _service.GetOnlylistMaquinarias();

            if (registros == null || !registros.Any())
                return NotFound();
            return Ok(registros);
        }

        [HttpGet]
        [Route("pagMaquinaria")]
        public async Task<ActionResult<PaginacionRespuesta<MaquinariaDto>>> GetListadoMaquinaria(
            int page = 1,
            int pageSize = 5,
            string searchTerm = "")
        {
            var respuesta = await _service.PaginadoMaquinariasAsync(page, pageSize, searchTerm);

            if (respuesta.Registros == null || !respuesta.Registros.Any())
            {
                // devolver objeto válido vacío
                return Ok(new PaginacionRespuesta<MaquinariaDto>
                {
                    Registros = new List<MaquinariaDto>(),
                    Total = 0
                });
            }

            return Ok(respuesta);
        }


        [HttpPost]
        public async Task<ActionResult<int>> CreateMaquinariaCTRL([FromBody] RegistroMaquinariaDto dto)
        {

 
            var user = User.Identity?.Name ?? "Desconocido";
            var newId = await _service.CreateMaquinariaSER(dto,user);
            return newId;
        }

        [HttpGet("{id:int}")]
        public async Task<ActionResult<RegistroMaquinariaDto>> GetMaquinariaByIdCTRL(int id)
        {
            if (id <= 0)
                return BadRequest("El ID debe ser mayor que cero.");

            var maquinaria = await _service.GetMaquinariaByIdSER(id);

            if (maquinaria == null)
                return NotFound($"No se encontró maquinaria con ID {id}");

            return Ok(maquinaria);
        }

        //[HttpPut("{id:int}")]
        //public async Task<IActionResult> UpdateMaquinariaCTRL(int id, [FromBody] RegistroMaquinariaDto dto)
        //{
        //    if (id <= 0)
        //        return BadRequest("El ID debe ser mayor que cero.");

        //    if (dto == null)
        //        return BadRequest("Los datos de la maquinaria son requeridos.");
        //    var user = User.Identity?.Name ?? "Desconocido";
        //    try
        //    {
        //        var actualizado = await _service.UpdateMaquinariaSER(id, dto,user);

        //        if (!actualizado)
        //            return NotFound($"No se encontró maquinaria con ID {id}");

        //        // ✅ Sin mensaje — solo confirmamos éxito
        //        return Ok();
        //    }
        //    catch (Exception ex)
        //    {
        //        return StatusCode(500, $"Error interno del servidor: {ex.Message}");
        //    }
        //}
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateMaquinariaCTRL(int id, [FromBody] RegistroMaquinariaDto dto)
        {
            if (id <= 0)
                return BadRequest("El ID debe ser mayor que cero.");

            if (dto == null)
                return BadRequest("Los datos de la maquinaria son requeridos.");

            var user = User.Identity?.Name ?? "Desconocido";

            try
            {
                var actualizado = await _service.UpdateMaquinariaSER(id, dto, user);

                if (!actualizado)
                    return NotFound($"No se encontró maquinaria con ID {id}");

             
                return Ok();
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Error interno del servidor", detalle = ex.Message });
            }
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteMaquinariaCTRL(int id)
        {
            var usuario = User.Identity?.Name ?? "Desconocido";

            var deleted = await _service.DeleteMaquinariaSER(id, usuario);

            if (deleted)
                return Ok();

            return NotFound(new { message = "No se pudo eliminar el bien, no existe o hubo un error." });
        }



    }




}
