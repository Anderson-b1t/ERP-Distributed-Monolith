using Dapper;
using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Models;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using System.Data;


namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class MaquinariaRepository: IMaquinariaRepository
    {
        private readonly DapperContext _context;
        public MaquinariaRepository(DapperContext con) {
            _context = con;
        
        }
        public async Task<IEnumerable<MaquinariaDto>> ListadoMaquinaria()
        {

            try
            {
                var query = "SELECT * FROM bienes WHERE id_categoria = @CategoriaId";

                using var conexion = _context.CreateConnection();

                var parametros = new { CategoriaId = 2 };
                var bienes = await conexion.QueryAsync<Bienes>(query, parametros);

                var listaMaquinas = new List<MaquinariaDto>();

                foreach (var bien in bienes)
                {
                    var maquina = new MaquinariaDto
                    {
                       id_bienes = bien.id_bienes,
                        Nombre = bien.nombre,
                        Marca = bien.marca,
                        Codigo = bien.codigo,
                        Descripcion = bien.descripcion,
                        Imagen=bien.imagen,
                        
                    };
                    listaMaquinas.Add(maquina);
                }

                return listaMaquinas;
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error al obtener maquinarias: {ex.Message}");
                return new List<MaquinariaDto>();
            }
        }

        public async Task<int> CreateNuevaMaquinaria(CreateBienesDto dto)
        {
            using var connection = _context.CreateConnection();

            string? fotoUrl = null;

            // Procesar la imagen si existe (ahora es base64 string)
            if (!string.IsNullOrEmpty(dto.Imagen))
            {
                // Convertir base64 a archivo físico
                fotoUrl = await GuardarImagenDesdeBase64(dto.Imagen);
            }

            var parameters = new
            {
                dto.Nombre,
                dto.Marca,
                dto.Codigo,
                dto.Unidad,
                IdCategoria = 2,
                dto.Descripcion,
                Imagen = fotoUrl ?? (object)DBNull.Value, // ← Manejo de null para SQL
                dto.IdAlmacen,
                Fecha = DateTime.Now,
                Usuario = "Mecanico" 
            };

            return await connection.ExecuteScalarAsync<int>(
                "sp_CrearBien",
                parameters,
                commandType: CommandType.StoredProcedure
            );
        }

        // Método auxiliar para guardar imagen desde base64
        private async Task<string?> GuardarImagenDesdeBase64(string base64String)
        {
            if (string.IsNullOrEmpty(base64String))
                return null;

            try
            {
                // Extraer el contenido base64
                var base64Data = base64String.Contains(",")
                    ? base64String.Split(',')[1]
                    : base64String;

                if (string.IsNullOrEmpty(base64Data))
                    return null;

                // Detectar formato
                var format = base64String.StartsWith("data:image/jpeg") ? ".jpg" :
                             base64String.StartsWith("data:image/png") ? ".png" :
                             base64String.StartsWith("data:image/gif") ? ".gif" : ".jpg";

                // Generar nombre único
                var fileName = $"{Guid.NewGuid()}{format}";
                var filePath = Path.Combine("wwwroot", "uploadsBien", "ImagenBien", fileName);

                // Crear directorio de forma segura
                var directoryPath = Path.GetDirectoryName(filePath);
                if (!string.IsNullOrEmpty(directoryPath))
                {
                    Directory.CreateDirectory(directoryPath);
                }

                // Convertir y guardar
                var imageBytes = Convert.FromBase64String(base64Data);

                if (imageBytes == null || imageBytes.Length == 0)
                    return null;

                await File.WriteAllBytesAsync(filePath, imageBytes);

                return $"/uploadsBien/ImagenBien/{fileName}";
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error guardando imagen: {ex.Message}");
                return null;
            }
        }


    }
}
