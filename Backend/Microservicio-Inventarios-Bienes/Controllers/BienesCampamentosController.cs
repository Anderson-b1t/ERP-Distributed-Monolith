using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class BienesCampamentosController : ControllerBase
    {
        private readonly IBienesCampamentosService _service;

        public BienesCampamentosController(IBienesCampamentosService service)
        {
            _service = service;
        }

        // GET: api/BienesCampamentos/paginado
        [HttpGet("paginado")]
        public async Task<IActionResult> GetPaginado(
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10,
            [FromQuery] int idAlmacen = 0,
            [FromQuery] string? searchTerm = null,
            [FromQuery] bool filtrarStockBajo = false
       
        )
        {
            if (idAlmacen == 0)
                return BadRequest("Se requiere un Id de Almacén.");

            var (registros, total) = await _service.GetRegistrosPaginadosAsync(
                page,
                pageSize,
                idAlmacen,
                searchTerm,
                filtrarStockBajo
              
            );

            return Ok(new
            {
                registros,
                total
            });
        }
    }
}
