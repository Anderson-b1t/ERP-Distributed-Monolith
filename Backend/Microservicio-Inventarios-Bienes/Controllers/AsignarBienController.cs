using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AsignarBienController : ControllerBase
    {
        private readonly IAsignarBienService _service;

        public AsignarBienController(IAsignarBienService service)
        {
            _service = service;
        }

        // GET: api/AsignarBien
        [HttpGet]
        public async Task<IEnumerable<AsignarBienDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/AsignarBien/5
        [HttpGet("{id:int}")]
        public async Task<ActionResult<AsignarBienDto>> GetById(int id)
        {
            try
            {
                var result = await _service.GetByIdAsync(id);
                return Ok(result);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
        }

        // POST: api/AsignarBien
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateAsignarBienDto dto)
        {
            var usuario = User?.Identity?.Name;
            if (string.IsNullOrEmpty(usuario))
                return Unauthorized("No se pudo identificar al usuario.");

            try
            {
                var newId = await _service.CreateAsync(dto, usuario);
                return CreatedAtAction(nameof(GetById), new { id = newId }, newId);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }


        [HttpPost("asignar/{idalmacen}")]
        public async Task<IActionResult> AsignarBienCampamento(
      [FromBody] CreateAsignarBienDto dto,
      [FromRoute] int idalmacen)
        {
            try
            {
                // 🔹 ejemplo de cómo sacar usuario logueado de los claims
                var usuario = User?.Identity?.Name ?? "sistema";

                var idAsignacion = await _service.CreateAsyncCampamento(dto, usuario, idalmacen);

                return Ok(new { IdAsignacion = idAsignacion, Message = "Asignación registrada correctamente." });
            }
            catch (SqlException ex)
            {
                // Errores de SQL (RAISERROR desde el SP)
                return BadRequest(new { Error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Error = "Error interno en el servidor.", Detail = ex.Message });
            }
        }


        // PUT: api/AsignarBien/5
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateAsignarBienDto dto)
        {
            try
            {
              
                var usuario = User?.Identity?.Name ?? "Desconocido";

                var result = await _service.UpdateAsync(id, dto, usuario);
                if (!result)
                    return NotFound("No se pudo actualizar la asignación.");

                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // DELETE: api/AsignarBien/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            try
            {
                
                var usuario = User?.Identity?.Name ?? "Desconocido";

                var result = await _service.DeleteAsync(id, usuario);
                if (!result)
                    return NotFound("No se pudo eliminar la asignación.");

                return NoContent();
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(ex.Message);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(ex.Message);
            }
        }



            // POST: api/AsignarBien/Transferir
            [Authorize]
        [HttpPost("Transferir")]
        public async Task<IActionResult> Transferir([FromBody] TransferirBienesDto dto)
        {
            // 1. Obtener claims desde el token
            var usuario = User.Identity?.Name ?? User.FindFirst("unique_name")?.Value;
            if (string.IsNullOrEmpty(usuario))
                return Unauthorized("No se pudo identificar al usuario.");

            int idEmpleado = int.Parse(User.FindFirst("id_empleado")?.Value ?? "0");
            int idArea = int.Parse(User.FindFirst("id_area")?.Value ?? "0");

            if (idEmpleado == 0 || idArea == 0)
                return BadRequest("No se pudo obtener información del usuario logueado.");

            foreach (var bien in dto.Bienes)
            {
                            var ok = await _service.AsignarBienesAAlmacenAsync(
                bien.IdBien,
                dto.IdAlmacenOrigen,   
                dto.IdAlmacenDestino,
                bien.Cantidad,
                usuario!,
                idEmpleado,
                idArea,
                bien.Observacion
            );


                if (!ok)
                    return BadRequest(new { mensaje = $"Error al transferir el bien {bien.IdBien}" });
            }

            return Ok(new { mensaje = "Transferencia exitosa" });
        }


        // POST: api/AsignarBien/TransferirBloque
        [Authorize]
        [HttpPost("TransferirBloque")]
        public async Task<IActionResult> TransferirBienesEnBloque([FromBody] TransferirBienesDto dto)
        {
            // 1. Obtener claims desde el token
            var usuario = User.Identity?.Name ?? User.FindFirst("unique_name")?.Value;
            if (string.IsNullOrEmpty(usuario))
                return Unauthorized("No se pudo identificar al usuario.");

            int idEmpleado = int.Parse(User.FindFirst("id_empleado")?.Value ?? "0");
            int idArea = int.Parse(User.FindFirst("id_area")?.Value ?? "0");

            // --- DEBUG: Loguear todos los claims ---
            Console.WriteLine("=== Claims del usuario logueado ===");
            foreach (var claim in User.Claims)
            {
                Console.WriteLine($"{claim.Type}: {claim.Value}");
            }
            Console.WriteLine("===================================");

            if (idEmpleado == 0 || idArea == 0)
                return BadRequest("No se pudo obtener información del usuario logueado.");

            // 2. Llamar servicio
            var resultado = await _service.TransferirBienesEnBloqueAsync(dto, usuario, idEmpleado, idArea);

            if (!resultado)
                return BadRequest("No se pudo transferir los bienes. Algún bien puede tener stock insuficiente.");

            return Ok(new { mensaje = "Bienes transferidos correctamente." });
        }


        [HttpGet("paged")]
        public async Task<ActionResult<PagedResponse<AsignarBienDto>>> GetPaged(
        [FromQuery] string? search,
        [FromQuery] DateTime? fechaInicio,
        [FromQuery] DateTime? fechaFin,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 10)
        {
            var result = await _service.GetPagedAsync(search, fechaInicio, fechaFin, page, pageSize);
            return Ok(result);
        }




        [HttpGet("paginadoAsig")]
        public async Task<ActionResult<PagedResponse<AsignarBienDto>>> GetAsignacionesPaginadas(
           [FromQuery] int page = 1,
           [FromQuery] int pageSize = 10,
           [FromQuery] int? idAlmacen = null,
           [FromQuery] string? searchTerm = "",
           [FromQuery] DateTime? fechaInicio = null,
           [FromQuery] DateTime? fechaFin = null
       )
        {
            var (registros, total) = await _service.GetAsignacionesPaginadasAsync(
                page,
                pageSize,
                idAlmacen,
                searchTerm,
                fechaInicio,
                fechaFin
            );

            var response = new PagedResponse<AsignarBienDto>
            {
                Data = registros,
                Total = total
            };

            return Ok(response);
        }




    }
}
