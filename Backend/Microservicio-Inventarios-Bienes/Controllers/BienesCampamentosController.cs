using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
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



        [HttpGet("stock-bajo")]
        public async Task<IActionResult> StockBajo([FromQuery] int? idAlmacen = null)
        {
            var resultado = await _service.GetStockBajoAsync(idAlmacen);
            return Ok(new { registros = resultado, total = resultado.Count });
        }


        [HttpGet("StockBajo/{idAlmacen}")]
        public async Task<IActionResult> GetStockBajo(int idAlmacen)
        {
            var result = await _service.GetStockBajoAsync( idAlmacen );
            // page=1, pageSize grande para traer todos, searchTerm vacío, filtrarStockBajo=true
            return Ok(result);
        }


    }
}
