using MicroservicioAuth.Dto;
using MicroservicioAuth.Service.IService;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity.Data;
using Microsoft.AspNetCore.Mvc;

namespace MicroservicioAuth.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;

        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }
        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoguinRequestDto dto)
        {
            var response = await _authService.AuthenticateAsync(dto);
            if (response == null)
                return Unauthorized(new { message = "Usuario o contraseña incorrectos" });

            return Ok(response);
        }


    }



  
}
