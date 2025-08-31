
using MicroservicioAuth.Dto;
using MicroservicioAuth.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace MicroservicioAuth.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PasswordResetsController : ControllerBase
    {
        private readonly IPasswordResetsService _service;

        public PasswordResetsController(IPasswordResetsService service)
        {
            _service = service;
        }
    
        [HttpPost("request-reset")]

        public async Task<IActionResult> RequestReset([FromBody] PasswordResetDto dto)
        {
            var result = await _service.RequestPasswordResetAsync(dto);
            if (result == null)
                return NotFound("Usuario no encontrado");

            return Ok(result); // aquí podrías enviar un email con result.Token
        }


        [HttpPost("reset")]
        public async Task<IActionResult> ResetPassword([FromQuery] string token, [FromBody] string nuevaContrasena)
        {
            var success = await _service.ResetPasswordAsync(token, nuevaContrasena);
            if (!success)
                return BadRequest("Token inválido o expirado");

            return Ok("Contraseña actualizada correctamente");
        }
    }
}