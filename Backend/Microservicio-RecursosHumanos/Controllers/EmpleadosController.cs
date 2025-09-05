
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

        public EmpleadosController(IEmpleadosService service)
        {
            _service = service;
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
            return CreatedAtAction(nameof(GetById), new { id }, dto);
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
            await _service.DeleteAsync(id);
            return NoContent();
            // Igual, si no existe o algo falla, lo maneja el middleware
        }



        [HttpPost("upload-photo/{id}")]
        public async Task<IActionResult> SubirFoto(int id, IFormFile foto)
        {
            if (foto == null || foto.Length == 0)
                return BadRequest("La imagen es requerida.");

            // Generar un nombre único para el archivo
            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(foto.FileName)}";
            var filePath = Path.Combine("wwwroot/uploads/empleados", fileName);

            // Asegurarse que el directorio exista
            Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);

            // Guardar el archivo en el servidor
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await foto.CopyToAsync(stream);
            }

            var fotoUrl = $"/uploads/empleados/{fileName}";

            // Llamar al servicio para actualizar la ruta de la foto en la base de datos
            await _service.UpdateFotoAsync(id, fotoUrl);

            return Ok(new { message = "Foto subida correctamente", url = fotoUrl });
        }





    }
}
