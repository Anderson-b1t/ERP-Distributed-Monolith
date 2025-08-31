using MicroservicioAuth.Dto;
using MicroservicioAuth.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MicroservicioAuth.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class LoginLogsController : ControllerBase
    {
        private readonly ILoginLogsService _service;

        public LoginLogsController(ILoginLogsService service)
        {
            _service = service;
        }

        [HttpPost]
        public async Task<IActionResult> RegistrarLog(LoginLogDto log)
        {
            await _service.RegistrarLogAsync(log);
            return Ok();
        }

        [HttpGet("{idUsuario}")]
        public async Task<IActionResult> GetLogs(int idUsuario)
        {
            var logs = await _service.GetLogsUsuarioAsync(idUsuario);
            return Ok(logs);
        }
    }
}