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
            int pageSize = 10,
            string searchTerm = "",
            bool filtrarStockBajo = false)
        {
            var respuesta = await _service.PaginadoMaquinariasAsync(page, pageSize, searchTerm, filtrarStockBajo);

            if (respuesta.Registros == null || !respuesta.Registros.Any())
                return NotFound("No se encontraron resultados con los filtros aplicados.");

            return Ok(respuesta);
        }
        //[HttpPost]
        //public async Task<ActionResult<int>> Create([FromBody] CreateBienesDto dto)
        //{
        //    var newId = await _service.CreateAsync(dto);
        //    return CreatedAtAction(nameof(GetById), new { id = newId }, newId);
        //}


    }



    
}
