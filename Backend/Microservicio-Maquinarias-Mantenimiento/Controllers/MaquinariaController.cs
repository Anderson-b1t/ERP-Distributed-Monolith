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
        [HttpPost]
        public async Task<ActionResult<int>> CreateMaquinariaCTRL([FromBody] CreateBienesDto dto)
        {
            var newId = await _service.CreateMaquinariaSER(dto);
            return newId;
        }



        //[HttpGet("imagen/{codigo}")]
        //public IActionResult GetImagenPorCodigo(string codigo)
        //{
        //    var carpeta = Path.Combine(_env.WebRootPath, "uploadsBien", "ImagenBien");

        //    // busca cualquier extensión (jpg, png, jpeg, etc.)
        //    var archivo = Directory.GetFiles(carpeta, $"{codigo}.*").FirstOrDefault();

        //    if (archivo == null)
        //        return NotFound(new { message = "Imagen no encontrada en servidor" });

        //    var nombreArchivo = Path.GetFileName(archivo);
        //    var url = $"{Request.Scheme}://{Request.Host}/uploadsBien/ImagenBien/{nombreArchivo}";

        //    return Ok(url);
        //}



    }




}
