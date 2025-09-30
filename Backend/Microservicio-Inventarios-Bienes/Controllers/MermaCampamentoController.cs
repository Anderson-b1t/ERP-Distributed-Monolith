using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MermaCampamentoController : ControllerBase
    {
        private readonly IMermaCampamentoService _service;

        public MermaCampamentoController(IMermaCampamentoService service)
        {
            _service = service;
        }

        // ✅ POST: api/MermaCampamento
        [HttpPost]
        public async Task<IActionResult> Create([FromBody] MermaCampamento merma)
        {
            if (merma == null)
                return BadRequest("La merma no puede ser nula.");

            try
            {
                var id = await _service.AddAsync(merma);
                return CreatedAtAction(nameof(GetById), new { id }, merma);
            }
            catch (ArgumentException ex)
            {
                return BadRequest(ex.Message);
            }
        }

        // ✅ GET: api/MermaCampamento
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var mermas = await _service.GetAllAsync();
            return Ok(mermas);
        }

        // ✅ GET: api/MermaCampamento/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var merma = await _service.GetByIdAsync(id);

            if (merma == null)
                return NotFound($"No se encontró la merma con Id {id}");

            return Ok(merma);
        }
        // GET api/MermaCampamento/almacen/5
        [HttpGet("almacen/{idAlmacen}")]
        public async Task<IActionResult> GetByAlmacen(int idAlmacen)
        {
            var result = await _service.GetByAlmacenAsync(idAlmacen);
            return Ok(result);
        }

        [HttpGet("buscar")]
        public async Task<IActionResult> BuscarMermas(
            [FromQuery] int? idAlmacen,
            [FromQuery] string? nombreBien,
            [FromQuery] DateTime? fechaInicio,
            [FromQuery] DateTime? fechaFin,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 10)
        {
            var resultado = await _service.BuscarMermasAsync(
                idAlmacen,
                nombreBien,
                fechaInicio,
                fechaFin,
                page,
                pageSize
            );

            return Ok(new
            {
                data = resultado.Data,
                totalRegistros = resultado.TotalRegistros,
                page,
                pageSize
            });
        }



    }
}
