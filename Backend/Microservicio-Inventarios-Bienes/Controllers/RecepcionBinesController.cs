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

            var usuario = User.Identity?.Name ?? "Desconocido";


            var newId = await _service.CreateAsync(dto, dto.IdCategoria, dto.IdAlmacen, usuario);

            return CreatedAtAction(nameof(GetById), new { id = newId }, dto);
        }


        [HttpPut("{idBien}")]
        public async Task<IActionResult> Update(
      int idBien,
      [FromBody] UpdateRecepcionBinesDto dto,
      [FromQuery] int idCategoria,
      [FromQuery] int idAlmacen)
        {
            if (dto == null)
                return BadRequest("El objeto DTO no puede ser nulo");
            var usuario = User.Identity?.Name ?? "Desconocido";

            await _service.UpdateAsync(idBien, dto, idCategoria, idAlmacen, usuario);
            return NoContent(); // o Ok("Actualizado correctamente")
        }


        // DELETE: api/RecepcionBines/{id}
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            // Obtener el usuario logueado desde el contexto
            var usuario = HttpContext.User.Identity?.Name ?? "Desconocido";

            // Llamamos al servicio para eliminar
            var deleted = await _service.DeleteAsync(id, usuario);

            if (deleted)  // Si se eliminó correctamente
            {
                return Ok(new { message = "Eliminado con éxito" });
            }
            else  // Si no se pudo eliminar
            {
                return NotFound(new { message = "No se pudo eliminar el bien, no existe." });
            }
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
        public async Task<IActionResult> GetPaginado(
          int page = 1,
          int pageSize = 10,
          string? searchTerm = "",
          bool filtrarStockBajo = false,
          string? fechaInicio = null,
          string? fechaFin = null)
        {
            var (registros, total) = await _service.GetRegistrosPaginadosAsync(page, pageSize, searchTerm, filtrarStockBajo, fechaInicio, fechaFin);
            return Ok(new { registros, total });
        }



        [HttpPost("upload-photo/{id}")]
        public async Task<IActionResult> SubirFoto(int id, IFormFile foto)
        {
            if (foto == null || foto.Length == 0)
                return BadRequest("La imagen es requerida.");

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(foto.FileName)}";
            var filePath = Path.Combine("wwwroot/uploads/ImagenBien", fileName);
            Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await foto.CopyToAsync(stream);
            }

            var fotoUrl = $"/uploads/ImagenBien/{fileName}";

            // Llamada al nuevo método del service
            await _service.UpdateFotoAsync(id, fotoUrl);

            return Ok(new { message = "Foto subida correctamente", url = fotoUrl });
        }




    }
}
