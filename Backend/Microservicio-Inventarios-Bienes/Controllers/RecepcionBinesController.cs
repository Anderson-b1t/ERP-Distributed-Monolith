using Microsoft.AspNetCore.Mvc;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class RecepcionBinesController : ControllerBase
    {
        private readonly IRecepcionBinesService _service;

        public RecepcionBinesController(IRecepcionBinesService service)
        {
            _service = service;
        }

        // GET: api/RecepcionBines
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/RecepcionBines/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetSingleByBienIdAsync(id);
            if (result == null)
                return NotFound(new { message = "Bien no encontrado" });

            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateRecepcionBinesDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var newId = await _service.CreateAsync(dto, dto.IdCategoria, dto.IdAlmacen);

            return CreatedAtAction(nameof(GetById), new { id = newId }, dto);
        }


        // DELETE: api/RecepcionBines/{id}
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var deleted = await _service.DeleteAsync(id);
            if (!deleted)
                return NotFound(new { message = "No se pudo eliminar el bien, no existe." });

            return NoContent();
        }


        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar([FromQuery] string filtro)
        {
            if (string.IsNullOrWhiteSpace(filtro))
                return BadRequest("El filtro no puede estar vacío.");

            var resultado = await _service.BuscarBienAsync(filtro);

            if (!resultado.Any())
                return NotFound("No se encontraron bienes con ese filtro.");

            return Ok(resultado);
        }


        [HttpGet("stock-bajo")]
        public async Task<IActionResult> StockBajo()
        {
            var resultado = await _service.ObtenerStockBajoAsync();

            if (!resultado.Any())
                return NotFound("No hay bienes con stock bajo.");

            return Ok(resultado);
        }

        [HttpGet("buscar-global")]
        public async Task<IActionResult> BuscarGlobal([FromQuery] string searchTerm, [FromQuery] bool filtrarStockBajo = false)
        {
            var resultado = await _service.BuscarBienGlobalAsync(searchTerm, filtrarStockBajo);

            if (!resultado.Any())
                return NotFound("No se encontraron bienes con ese criterio.");

            return Ok(resultado);
        }


        [HttpPost("registrar-masivo")]
        public async Task<IActionResult> RegistrarMasivo([FromForm] IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No se ha proporcionado un archivo válido.");

            try
            {
                var resultados = await _service.RegistrarMasivoAsync(file);

                return Ok(new
                {
                    TotalRegistros = resultados.Count,
                    Registros = resultados
                });
            }
            catch (Exception ex)
            {
                // Opcional: loguear error
                return StatusCode(StatusCodes.Status500InternalServerError, new { Error = ex.Message });
            }
        }

        [HttpGet("paginado")]
        public async Task<IActionResult> GetPaginado(int page, int pageSize, string? searchTerm = "", bool filtrarStockBajo = false)
        {
            var result = await _service.GetRegistrosPaginadosAsync(page, pageSize, searchTerm, filtrarStockBajo);
            return Ok(new { registros = result.registros, total = result.total });
        }

    }
}
