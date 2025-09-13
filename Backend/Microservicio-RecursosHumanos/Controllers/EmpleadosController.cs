
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class EmpleadosController : ControllerBase
    {
        private readonly IEmpleadosService _service;
        private readonly IWebHostEnvironment _env;

        public EmpleadosController(IEmpleadosService service, IWebHostEnvironment env)
        {
            _service = service;
            _env = env;
        }

        // GET: api/empleados
        [HttpGet]
        public async Task<ActionResult<IEnumerable<EmpleadosDto>>> GetAll()
        {
            var empleados = await _service.GetAllAsync();
            return Ok(empleados);
        }

        // GET: api/empleados/{id}
        [HttpGet("{id}")]
        public async Task<ActionResult<EmpleadosDto>> GetById(int id)
        {
            var empleado = await _service.GetByIdAsync(id);
            return Ok(empleado);
            // Si no existe, el service lanza una excepción 
            // y el middleware la maneja (404 o 400)
        }

        // POST: api/empleados
        [HttpPost]
        public async Task<ActionResult<int>> Create([FromBody] CreateEmpleadoDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return Ok(id); // ahora devuelve solo el número
        }


        // PUT: api/empleados/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateEmpleadoDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
            // Si falla, la excepción sube al middleware
        }

        // DELETE: api/empleados/{id}
        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var eliminado = await _service.DeleteAsync(id);

            if (!eliminado)
                return NotFound(new { message = "Empleado no encontrado" });

            return NoContent(); // Todo correcto
        }


        [HttpPost("upload-photo/{id}")]
        public async Task<IActionResult> SubirFoto(int id, IFormFile foto)
        {
            if (foto == null || foto.Length == 0)
                return BadRequest("La imagen es requerida.");

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(foto.FileName)}";
            var filePath = Path.Combine("wwwroot/uploads/empleados", fileName);
            Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await foto.CopyToAsync(stream);
            }

            var fotoUrl = $"/uploads/empleados/{fileName}";

            // Llamada al nuevo método del service
            await _service.UpdateFotoAsync(id, fotoUrl);

            return Ok(new { message = "Foto subida correctamente", url = fotoUrl });
        }

        [HttpGet("imagen/{codigo}")]
        public IActionResult GetImagenPorCodigo(string codigo)
        {
            var carpeta = Path.Combine(_env.WebRootPath, "uploads", "empleados");

            // busca cualquier extensión (jpg, png, jpeg, etc.)
            var archivo = Directory.GetFiles(carpeta, $"{codigo}.*").FirstOrDefault();

            if (archivo == null)
                return NotFound(new { message = "Imagen no encontrada en servidor" });

            var nombreArchivo = Path.GetFileName(archivo);
            var url = $"{Request.Scheme}://{Request.Host}/uploads/empleados/{nombreArchivo}";

            return Ok(url);
        }





    }
}
