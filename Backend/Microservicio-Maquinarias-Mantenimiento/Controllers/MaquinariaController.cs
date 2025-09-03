using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Maquinarias_Mantenimiento.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class MaquinariaController : ControllerBase
    {
 
        private readonly IListadoMaquinariaService _service;
        public MaquinariaController(IListadoMaquinariaService ser)
        {
            _service = ser;

        }


        //[HttpGet]
        //[Route("ListMaquina")]
        //public async Task<IEnumerable<MaquinariaDto>> GetListadoMaquinariass()


        //{
        //    var registros = _service.GetPaginadoMaquinarias();
        //    if (registros == null || !registros.Any())
        //        return NotFound();
        //    return Ok(registros);
        //}

        //[HttpGet]
        //[Route("pagMaquina")]

        //public async Task<ActionResult<PaginacionRespuesta<MaquinaDto>>> GetListadoMaquinaria(
        //    int page = 1,
        //    int pageSize = 10,
        //    string searchTerm = "",
        //    bool filtrarStockBajo = false)
        //{
        //    var respuesta = await _service.PaginadoMaquinariaAsync(page, pageSize, searchTerm, filtrarStockBajo);

        //    if (respuesta.Registros == null || !respuesta.Registros.Any())
        //        return NotFound("No se encontraron resultados con los filtros aplicados.");

        //    return Ok(respuesta);
        //}

        //[HttpGet]
        //[Route("Maquinarias")]

        //public async Task<ActionResult<PaginacionRespuestaMaq<BienMaquinariaDto>>> GetListadoMaquinarias(
        //        int page = 1,
        //        int pageSize = 10,
        //        string searchTerm = "",
        //        bool filtrarStockBajo = false)
        //{
        //    var respuesta = await _service.PaginadoMaquinariassAsync(page, pageSize, searchTerm, filtrarStockBajo);

        //    if (respuesta.Registros == null || !respuesta.Registros.Any())
        //        return NotFound("No se encontraron resultados con los filtros aplicados.");

        //    return Ok(respuesta);
        //}
    }



    
}
