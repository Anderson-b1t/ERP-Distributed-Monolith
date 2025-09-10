using Microsoft.AspNetCore.Mvc;
using SixLabors.ImageSharp;
using SixLabors.ImageSharp.Processing;


namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ImagenesBienesController : ControllerBase
    {
        private readonly string _uploadsPath;

        public ImagenesBienesController(IWebHostEnvironment env)
        {
            // Ruta física donde se guardan las fotos
            _uploadsPath = Path.Combine(env.ContentRootPath, "wwwroot", "uploadsBien", "ImagenBien");
        }

        [HttpGet("{size}/{fileName}")]
        public IActionResult GetImage(string size, string fileName)
        {
            var filePath = Path.Combine(_uploadsPath, fileName);

            if (!System.IO.File.Exists(filePath))
                return NotFound("Imagen no encontrada");

            // 🔹 Usar el nombre completo para evitar ambigüedad
            using var image = SixLabors.ImageSharp.Image.Load(filePath);

            int width = size.ToLower() switch
            {
                "small" => 32,
                "medium" => 64,
                "large" => 128,
                _ => 64
            };

            image.Mutate(x => x.Resize(new ResizeOptions
            {
                Mode = ResizeMode.Crop,
                Size = new Size(width, width)
            }));

            using var ms = new MemoryStream();

            var extension = Path.GetExtension(filePath).ToLower();
            string contentType;

            switch (extension)
            {
                case ".png":
                    image.SaveAsPng(ms);
                    contentType = "image/png";
                    break;
                case ".jpg":
                case ".jpeg":
                    image.SaveAsJpeg(ms);
                    contentType = "image/jpeg";
                    break;
                case ".gif":
                    image.SaveAsGif(ms);
                    contentType = "image/gif";
                    break;
                default:
                    image.SaveAsJpeg(ms);
                    contentType = "image/jpeg";
                    break;
            }

            ms.Position = 0;
            return File(ms.ToArray(), contentType);
        }
    }
}
