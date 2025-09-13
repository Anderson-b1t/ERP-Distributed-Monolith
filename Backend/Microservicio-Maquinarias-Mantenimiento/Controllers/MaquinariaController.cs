using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class MaquinariaController : ControllerBase
    {
 
        private readonly IListadoMaquinariaService _service;
        public MaquinariaController(IListadoMaquinariaService ser)
        {
            _service = ser;

        }


        [HttpGet]
        [Route("ListMaquina")]
        public async Task<ActionResult<MaquinariaDto>> ListadoMaquinariasctr()


        {
            var registros = await _service.GetOnlylistMaquinarias();

            if (registros == null || !registros.Any())
                return NotFound();
            return Ok(registros);
        }

        [HttpGet]
        [Route("pagMaquinaria")]
        public async Task<ActionResult<PaginacionRespuesta<MaquinariaDto>>> GetListadoMaquinaria(
            int page = 1,
            int pageSize = 5,
            string searchTerm = "")
        {
            var respuesta = await _service.PaginadoMaquinariasAsync(page, pageSize, searchTerm);

            if (respuesta.Registros == null || !respuesta.Registros.Any())
            {
                // devolver objeto válido vacío
                return Ok(new PaginacionRespuesta<MaquinariaDto>
                {
                    Registros = new List<MaquinariaDto>(),
                    Total = 0
                });
            }

            return Ok(respuesta);
        }


        [HttpPost]
        public async Task<ActionResult<int>> CreateMaquinariaCTRL([FromBody] CreateBienesDto dto)
        {
            var user = User.Identity?.Name ?? "Desconocido";
            var newId = await _service.CreateMaquinariaSER(dto,user);
            return newId;
        }





    }




}
