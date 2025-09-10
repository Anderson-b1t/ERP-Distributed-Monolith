
using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace Microservicio_RecursosHumanos.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class UsuariosController : ControllerBase
    {
        private readonly IUsuariosService _service;

        public UsuariosController(IUsuariosService service)
        {
            _service = service;
        }

        // GET: api/usuarios
        [HttpGet]
   
        public async Task<ActionResult<IEnumerable<UsuariosDto>>> GetAll()
        {
            var usuarios = await _service.GetAllAsync();
            return Ok(usuarios);
        }

        // GET: api/usuarios/{id}
        [HttpGet("{id}")]
        [Authorize]
        public async Task<ActionResult<UsuariosDto>> GetById(int id)
        {
            var usuario = await _service.GetByIdAsync(id);
            return Ok(usuario);
            // Si no existe, el middleware de errores lo maneja
        }

        // POST: api/usuarios
        [HttpPost]
        [Authorize]
        public async Task<ActionResult<int>> Create([FromBody] CreateUsuarioDto dto)
        {
            var id = await _service.CreateAsync(dto);
            return CreatedAtAction(nameof(GetById), new { id }, dto);
        }

        // PUT: api/usuarios/{id}
        [HttpPut("{id}")]
     
        public async Task<IActionResult> Update(int id, [FromBody] UpdateUsuarioDto dto)
        {
            await _service.UpdateAsync(id, dto);
            return NoContent();
        }

        // DELETE: api/usuarios/{id}
        [HttpDelete("{id}")]
        [Authorize]
        public async Task<IActionResult> Delete(int id)
        {
            await _service.DeleteAsync(id);
            return NoContent();
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoguinRequestDto dto)
        {
            var response = await _service.AuthenticateAsync(dto);
            if (response == null)
                return Unauthorized(new { message = "Usuario o contraseña incorrectos" });

            return Ok(response);
        }
        [HttpGet("me")]
        [Authorize]
        public async Task<ActionResult<UsuariosDto>> Me()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (string.IsNullOrEmpty(userIdClaim))
                return Unauthorized(new { message = "Token inválido o sin ID de usuario" });

            if (!int.TryParse(userIdClaim, out var userId))
                return Unauthorized(new { message = "ID de usuario inválido" });

            var usuario = await _service.GetByIdAsync(userId);
            if (usuario == null)
                return NotFound(new { message = "Usuario no encontrado" });

            return Ok(usuario);
        }



    }
}
