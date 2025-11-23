using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Newtonsoft.Json.Linq;
using System.Globalization;
using System.Security.Claims;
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


        [HttpDelete("{id:int}")]
        public async Task<IActionResult> Delete(int id)
        {
            var usuario = User.Identity?.Name ?? "Desconocido";

            var deleted = await _service.DeleteAsync(id, usuario);

            if (deleted)
                return Ok(new { message = "Bien eliminado con éxito" });

            return NotFound(new { message = "No se pudo eliminar el bien, no existe o hubo un error." });
        }

        [HttpDelete("multiple")]
        public async Task<IActionResult> DeleteVarios([FromBody] List<int> ids)
        {
            if (ids == null || ids.Count == 0)
                return BadRequest(new { message = "Debe enviar al menos un ID" });

            var usuario = User.Identity?.Name ?? "Desconocido";

            var deleted = await _service.DeleteBienesAsync(ids, usuario);

            if (deleted)
                return Ok(new { message = "Bienes eliminados con éxito" });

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
        public async Task<IActionResult> GetStockBajo(int? idAlmacen = null)
        {
            if (idAlmacen == null)
            {
                return BadRequest("Debe proporcionar un IdAlmacen.");
            }

            var stockBajo = await _service.GetStockBajoAsync(idAlmacen);

            if (stockBajo == null || !stockBajo.Any())
            {
                return NotFound("No hay bienes con stock bajo para el almacén especificado.");
            }

            return Ok(stockBajo);
        }



        [HttpGet("buscar-global")]
        public async Task<IActionResult> BuscarGlobal([FromQuery] string searchTerm, [FromQuery] bool filtrarStockBajo = false)
        {
            var resultado = await _service.BuscarBienGlobalAsync(searchTerm, filtrarStockBajo);

            if (!resultado.Any())
                return NotFound("No se encontraron bienes con ese criterio.");

            return Ok(resultado);
        }


        [HttpGet("paginado")]
        public async Task<IActionResult> GetRegistrosPaginados(
            int page,
            int pageSize,
            string? searchTerm,
            int? stockMinimo,
            DateTime? fechaInicio,
            DateTime? fechaFin,
            int? idAlmacen,
            string? listaCategorias // ojo: aquí llega como "1,2,3"
        )
        {
            var categorias = !string.IsNullOrEmpty(listaCategorias)
                ? listaCategorias.Split(',').Select(int.Parse).ToList()
                : null;

            var (registros, total) = await _service.GetRegistrosPaginadosAsync(
                page, pageSize, searchTerm, stockMinimo, fechaInicio, fechaFin, idAlmacen, categorias
            );

            return Ok(new { registros, total });
        }



        //[HttpPost("upload-photo/{id}")]
        //public async Task<IActionResult> SubirFoto(int id, IFormFile foto)
        //{
        //    if (foto == null || foto.Length == 0)
        //        return BadRequest("La imagen es requerida.");

        //    var fileName = $"{Guid.NewGuid()}{Path.GetExtension(foto.FileName)}";
        //    var filePath = Path.Combine("wwwroot/uploadsBien/ImagenBien", fileName);
        //    Directory.CreateDirectory(Path.GetDirectoryName(filePath)!);

        //    using (var stream = new FileStream(filePath, FileMode.Create))
        //    {
        //        await foto.CopyToAsync(stream);
        //    }

        //    var fotoUrl = $"/uploadsBien/ImagenBien/{fileName}";

        //    // Llamada al nuevo método del service
        //    await _service.UpdateFotoAsync(id, fotoUrl);

        //    return Ok(new { message = "Foto subida correctamente", url = fotoUrl });
        //}

        //NO ELIMINAR, FUNDAMENTAL(funciona como el original, ademas tiene utilidades agregadas)
        [HttpPost("upload-photo/{id}")]
        public async Task<IActionResult> SubirFoto(
            int id,
            IFormFile? foto,
            [FromForm] string? accion = null)
        {
            var uploadPath = Path.Combine("wwwroot", "uploadsBien", "ImagenBien");
            Directory.CreateDirectory(uploadPath);

            // 🧹 NUEVO: Eliminar imagen
            if (!string.IsNullOrEmpty(accion) && accion.Equals("eliminar", StringComparison.OrdinalIgnoreCase))
            {
                // Buscar cualquier archivo que contenga el ID en el nombre o cualquier imagen del bien
                var existingFiles = Directory.GetFiles(uploadPath)
                    .Where(f => Path.GetFileNameWithoutExtension(f).Contains(id.ToString()))
                    .ToList();

                foreach (var file in existingFiles)
                {
                    try { System.IO.File.Delete(file); } catch { /* ignorar */ }
                }

                // Actualizamos la base de datos (set imagen = null)
                await _service.UpdateFotoAsync(id, null);

                return Ok(new { message = "Imagen eliminada correctamente" });
            }

            // 🖼️ MODO ORIGINAL: compatibilidad total
            if (foto == null || foto.Length == 0)
                return BadRequest("La imagen es requerida.");

            var fileName = $"{id}_{Guid.NewGuid()}{Path.GetExtension(foto.FileName)}";
            var filePath = Path.Combine(uploadPath, fileName);

            // Si ya existía una imagen anterior, la reemplazamos (buscando físicamente)
            var oldFiles = Directory.GetFiles(uploadPath)
                .Where(f => Path.GetFileNameWithoutExtension(f).Contains(id.ToString()))
                .ToList();

            foreach (var old in oldFiles)
            {
                try { System.IO.File.Delete(old); } catch { /* ignorar */ }
            }

            // Guardar nueva imagen
            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await foto.CopyToAsync(stream);
            }

            var fotoUrl = $"/uploadsBien/ImagenBien/{fileName}";

            // Actualizar BD con la nueva ruta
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


        [HttpGet("buscar-google")]
        public async Task<IActionResult> BuscarGoogle([FromQuery] string query)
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

            if (!doc.RootElement.TryGetProperty("items", out var items) || items.GetArrayLength() == 0)
                return NotFound(new { message = "No se encontró imagen en Google para ese query" });

            var firstItem = items[0];

            // Nombre y descripción desde Google
            string? nombre = firstItem.TryGetProperty("title", out var title) ? title.GetString() : query;
            string? descripcion = firstItem.TryGetProperty("snippet", out var snippet) ? snippet.GetString() : "";

            // 🔹 Detección mejorada de marca
            string marca = "Desconocida";
            if (!string.IsNullOrEmpty(nombre))
            {
                var palabras = nombre.Split(' ', StringSplitOptions.RemoveEmptyEntries);

                if (palabras.Length >= 2)
                {
                    var posibleMarca = $"{palabras[0]} {palabras[1]}";

                    // Palabras que no deben considerarse parte de la marca
                    var blacklist = new[] { "Co.", "Inc.", "Ltd.", "LLC", "|", "-", "The" };

                    if (blacklist.Contains(palabras[1]))
                    {
                        marca = palabras[0]; // Solo la primera palabra
                    }
                    else
                    {
                        marca = posibleMarca; // Dos palabras
                    }
                }
                else
                {
                    marca = palabras[0];
                }
            }

            // URL de la imagen
            string? imageUrl =
                firstItem.TryGetProperty("link", out var link) ? link.GetString() :
                firstItem.TryGetProperty("image", out var image) && image.TryGetProperty("thumbnailLink", out var thumb) ? thumb.GetString() :
                null;

            if (string.IsNullOrEmpty(imageUrl))
                return NotFound(new { message = "No se encontró imagen válida en Google" });

            // 📥 Descargar la imagen desde Google
            var imageResp = await client.GetAsync(imageUrl);
            if (!imageResp.IsSuccessStatusCode)
                return StatusCode(500, new { message = "Error descargando imagen desde Google" });

            var imageBytes = await imageResp.Content.ReadAsByteArrayAsync();

            // 📂 Guardar en wwwroot/uploadsBien/ImagenBien/
            var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploadsBien", "ImagenBien");
            if (!Directory.Exists(uploadsPath))
                Directory.CreateDirectory(uploadsPath);

            var fileName = $"{Guid.NewGuid()}.jpg";
            var filePath = Path.Combine(uploadsPath, fileName);
            await System.IO.File.WriteAllBytesAsync(filePath, imageBytes);

            // Ruta relativa para devolver al frontend
            var relativePath = $"/uploadsBien/ImagenBien/{fileName}";

            return Ok(new
            {
                codigo = query,
                nombre,
                descripcion,
                marca,
                fecha = DateTime.Now.ToString("dd/MM/yyyy"),
                unidad = "Unidad",
                cantidad = 1,
                imagen = relativePath
            });
        }






        [HttpPost("registrar-masivo")]
        [Consumes("multipart/form-data")]
        public async Task<ActionResult<RecepcionBinesDto>> RegistrarMasivo([FromForm] IFormFile file)
        {
            var usuario = User.Identity?.Name ?? "Desconocido";

            if (file == null || file.Length == 0)
                return BadRequest("El archivo está vacío.");

            var resultado = await _service.RegistrarMasivoAsync(file, usuario);
            return Ok(resultado);
        }


        // POST: api/RecepcionBines/revertir
        [HttpPost("revertir-lote")]
        public async Task<IActionResult> RevertirLote(Guid idLote)

        {
            var usuario = User.Identity?.Name ?? "Desconocido";
            if (idLote == Guid.Empty) return BadRequest("Lote inválido.");

            await _service.RevertirLoteAsync(idLote, usuario);
            return Ok(new { mensaje = "Lote revertido correctamente." });
        }





        [HttpPost("upload-photo-url/{idBienes}")]
        public async Task<IActionResult> UploadPhotoFromUrl(int idBienes, [FromBody] UrlDto dto)
        {
            try
            {
                using var httpClient = new HttpClient();
                var imageBytes = await httpClient.GetByteArrayAsync(dto.Url);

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


        ////asignar codigo a imagen 
        [HttpGet("imagen-por-codigo/{codigo}")]
        public IActionResult GetImagenPorCodigos(string codigo)
        {
            var uploadsPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot/uploadsBien/ImagenBien");
            var extensions = new[] { ".jpg", ".jpeg", ".png", ".gif" };

            foreach (var ext in extensions)
            {
                var filePath = Path.Combine(uploadsPath, codigo + ext);
                if (System.IO.File.Exists(filePath))
                {
                    var urlImagen = $"/uploadsBien/ImagenBien/{codigo}{ext}";
                    return Ok(urlImagen);
                }
            }

            return NotFound(); // No se encontró imagen
        }

        // GET: api/RecepcionBines/lotes
        [HttpGet("lotes")]
        public async Task<IActionResult> ObtenerLotes()
        {
            var lotes = await _service.ObtenerLotesAsync();
            return Ok(lotes);
        }


    }
}
