using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;
using System.Globalization;
using System.Text.Json;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class RecepcionBinesController : ControllerBase
    {
        private readonly IRecepcionBinesService _service;
        private readonly IWebHostEnvironment _env;
        private readonly IHttpClientFactory _httpFactory;
        private readonly IConfiguration _config;

        public RecepcionBinesController(IRecepcionBinesService service,
                                        IWebHostEnvironment env,
                                        IHttpClientFactory httpFactory,
                                        IConfiguration config)
        {
            _service = service;
            _env = env;
            _httpFactory = httpFactory;
            _config = config;
        }


        // GET: api/RecepcionBines
        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var result = await _service.GetAllAsync();
            return Ok(result);
        }

        // GET: api/RecepcionBines/{id}
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetSingleByBienIdAsync(id);
            if (result == null)
                return NotFound(new { message = "Bien no encontrado" });

            return Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create([FromBody] CreateRecepcionBinesDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var usuario = User.Identity?.Name ?? "Desconocido";

            // Crear el bien y obtener el ID generado
            var newId = await _service.CreateAsync(dto, dto.IdCategoria, dto.IdAlmacen, usuario);

            // Retornamos un objeto que incluya el ID
            var response = new
            {
                id = newId,
                nombre = dto.Nombre,
                marca = dto.Marca,
                codigo = dto.Codigo,
                cantidadTotal = dto.CantidadTotal,
                unidad = dto.Unidad,
                fecha = dto.Fecha,
                tipoMovimiento = dto.TipoMovimiento,
                descripcion = dto.Descripcion,
                idCategoria = dto.IdCategoria,
                idAlmacen = dto.IdAlmacen
            };

            return CreatedAtAction(nameof(GetById), new { id = newId }, response);
        }





        [HttpPut("{idBien}")]
        public async Task<IActionResult> Update(
      int idBien,
      [FromBody] UpdateRecepcionBinesDto dto,
      [FromQuery] int idCategoria,
      [FromQuery] int idAlmacen)
        {


            if (dto == null)
                return BadRequest("El objeto DTO no puede ser nulo");
            var usuario = User.Identity?.Name ?? "Desconocido";

            await _service.UpdateAsync(idBien, dto, idCategoria, idAlmacen, usuario);
            return NoContent(); // o Ok("Actualizado correctamente")
        }


        // DELETE: api/RecepcionBines/{id}
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            // Obtener el usuario logueado desde el contexto
            var usuario = HttpContext.User.Identity?.Name ?? "Desconocido";

            // Llamamos al servicio para eliminar
            var deleted = await _service.DeleteAsync(id, usuario);

            if (deleted)  // Si se eliminó correctamente
            {
                return Ok(new { message = "Eliminado con éxito" });
            }
            else  // Si no se pudo eliminar
            {
                return NotFound(new { message = "No se pudo eliminar el bien, no existe." });
            }
        }




        // DELETE: api/RecepcionBines/multiple
        [HttpDelete("multiple")]
        public async Task<IActionResult> DeleteVarios([FromBody] List<int> ids)
        {
            if (ids == null || ids.Count == 0)
                return BadRequest(new { message = "Debe enviar al menos un ID" });

            var usuario = HttpContext.User.Identity?.Name ?? "Desconocido";

            var deleted = await _service.DeleteBienesAsync(ids, usuario);

            if (deleted)
                return Ok(new { message = "Bienes eliminados con éxito" });
            else
                return StatusCode(500, new { message = "Error eliminando bienes" });
        }






        [HttpGet("buscar")]
        public async Task<IActionResult> Buscar([FromQuery] string filtro)
        {
            if (string.IsNullOrWhiteSpace(filtro))
                return BadRequest("El filtro no puede estar vacío.");

            var resultado = await _service.BuscarBienAsync(filtro);

            if (!resultado.Any())
                return NotFound("No se encontraron bienes con ese filtro.");

            return Ok(resultado);
        }


        [HttpGet("stock-bajo")]
        public async Task<IActionResult> StockBajo()
        {
            var resultado = await _service.ObtenerStockBajoAsync();

            if (!resultado.Any())
                return NotFound("No hay bienes con stock bajo.");

            return Ok(resultado);
        }

        [HttpGet("buscar-global")]
        public async Task<IActionResult> BuscarGlobal([FromQuery] string searchTerm, [FromQuery] bool filtrarStockBajo = false)
        {
            var resultado = await _service.BuscarBienGlobalAsync(searchTerm, filtrarStockBajo);

            if (!resultado.Any())
                return NotFound("No se encontraron bienes con ese criterio.");

            return Ok(resultado);
        }


        [HttpPost("registrar-masivo")]
        public async Task<IActionResult> RegistrarMasivo([FromForm] IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No se ha proporcionado un archivo válido.");

            try
            {
                var resultados = await _service.RegistrarMasivoAsync(file);

                return Ok(new
                {
                    TotalRegistros = resultados.Count,
                    Registros = resultados
                });
            }
            catch (Exception ex)
            {
                // Opcional: loguear error
                return StatusCode(StatusCodes.Status500InternalServerError, new { Error = ex.Message });
            }
        }


        [HttpGet("paginado")]
        public async Task<IActionResult> GetPaginado(
         int page = 1,
         int pageSize = 10,
         string? searchTerm = "",
         bool filtrarStockBajo = false,
         string? fechaInicio = null,
         string? fechaFin = null
     )
        {
            DateTime? fechaInicioDt = null;
            DateTime? fechaFinDt = null;

            if (!string.IsNullOrEmpty(fechaInicio) &&
                DateTime.TryParseExact(fechaInicio, "dd/MM/yyyy",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out var fi))
            {
                fechaInicioDt = fi;
            }

            if (!string.IsNullOrEmpty(fechaFin) &&
                DateTime.TryParseExact(fechaFin, "dd/MM/yyyy",
                    CultureInfo.InvariantCulture,
                    DateTimeStyles.None,
                    out var ff))
            {
                fechaFinDt = ff;
            }

            var (registros, total) = await _service.GetRegistrosPaginadosAsync(
                page, pageSize, searchTerm, filtrarStockBajo, fechaInicioDt, fechaFinDt
            );

            return Ok(new { registros, total });
        }




        [HttpPost("upload-photo/{id}")]
        public async Task<IActionResult> SubirFoto(int id, IFormFile foto)
        {
            if (foto == null || foto.Length == 0)
                return BadRequest("La imagen es requerida.");

            var fileName = $"{Guid.NewGuid()}{Path.GetExtension(foto.FileName)}";
            var filePath = Path.Combine("wwwroot/uploadsBien/ImagenBien", fileName);
            Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await foto.CopyToAsync(stream);
            }

            var fotoUrl = $"/uploadsBien/ImagenBien/{fileName}";

            // Llamada al nuevo método del service
            await _service.UpdateFotoAsync(id, fotoUrl);

            return Ok(new { message = "Foto subida correctamente", url = fotoUrl });
        }

        [HttpGet("imagen/{codigo}")]
        public IActionResult GetImagenPorCodigo(string codigo)
        {
            var carpeta = Path.Combine(_env.WebRootPath, "uploadsBien", "ImagenBien");

            // busca cualquier extensión (jpg, png, jpeg, etc.)
            var archivo = Directory.GetFiles(carpeta, $"{codigo}.*").FirstOrDefault();

            if (archivo == null)
                return NotFound(new { message = "Imagen no encontrada en servidor" });

            var nombreArchivo = Path.GetFileName(archivo);
            var url = $"{Request.Scheme}://{Request.Host}/uploadsBien/ImagenBien/{nombreArchivo}";

            return Ok(url);
        }


        [HttpGet("buscar-imagen-google")]
        public async Task<IActionResult> BuscarImagenGoogle([FromQuery] string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return BadRequest(new { message = "query requerido" });

            var apiKey = _config["Google:ApiKey"];
            var cx = _config["Google:SearchEngineId"];

            if (string.IsNullOrEmpty(apiKey) || string.IsNullOrEmpty(cx))
                return StatusCode(500, new { message = "Google API key / SearchEngineId no configurados" });

            var client = _httpFactory.CreateClient();
            var url =
                $"https://www.googleapis.com/customsearch/v1?q={Uri.EscapeDataString(query)}&searchType=image&num=1&cx={cx}&key={apiKey}&safe=active";

            var resp = await client.GetAsync(url);
            if (!resp.IsSuccessStatusCode)
            {
                var body = await resp.Content.ReadAsStringAsync();
                return StatusCode((int)resp.StatusCode, new { message = "Error API Google", detail = body });
            }

            var json = await resp.Content.ReadAsStringAsync();
            using var doc = JsonDocument.Parse(json);

            var items = doc.RootElement.GetProperty("items");
            if (items.GetArrayLength() == 0)
                return NotFound(new { message = "No se encontró imagen en Google para ese query" });

            var firstItem = items[0];

            string? imageUrl =
                firstItem.TryGetProperty("link", out var link) ? link.GetString() :
                firstItem.TryGetProperty("image", out var image) && image.TryGetProperty("thumbnailLink", out var thumb) ? thumb.GetString() :
                firstItem.TryGetProperty("image", out var image2) && image2.TryGetProperty("contextLink", out var context) ? context.GetString() :
                null;

            if (string.IsNullOrEmpty(imageUrl))
                return NotFound(new { message = "No se encontró imagen válida en Google" });

            return Ok(new { url = imageUrl });
        }


        ///guardar imagen desde URL externa

        [HttpPost("upload-photo-from-url/{idBienes}")]
        public async Task<IActionResult> UploadPhotoFromUrl(int idBienes, [FromBody] string imageUrl)
        {
            try
            {
                using var httpClient = new HttpClient();
                var imageBytes = await httpClient.GetByteArrayAsync(imageUrl);

                // Generar nombre único
                var fileName = $"{Guid.NewGuid()}.jpg";
                var filePath = Path.Combine("wwwroot/uploadsBien/ImagenBien", fileName);

                await System.IO.File.WriteAllBytesAsync(filePath, imageBytes);

                var url = $"{Request.Scheme}://{Request.Host}/uploadsBien/ImagenBien/{fileName}";

                // TODO: actualizar el registro del bien en BD con la URL
                return Ok(new { url });
            }
            catch (Exception ex)
            {
                return BadRequest(new { error = ex.Message });
            }
        }





    }
}
