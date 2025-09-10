using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class ListadoMaquinariaService: IListadoMaquinariaService
    {
        private readonly IMaquinariaRepository _repository;

        public ListadoMaquinariaService(IMaquinariaRepository rep) { 
            _repository = rep; 
        
        }

        public async Task<IEnumerable<MaquinariaDto>> GetOnlylistMaquinarias()
        {
            return await _repository.ListadoMaquinaria();
        }

        // ✅ Servicio paginado y filtrado
        
        public async Task<PaginacionRespuesta<MaquinariaDto>> PaginadoMaquinariasAsync(
            int page = 1,
            int pageSize = 10,
            string searchTerm = "",
            bool filtrarStockBajo = false)
        {

            var listMaquinas =  await _repository.ListadoMaquinaria();
                

            // Filtro por búsqueda
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                listMaquinas = listMaquinas
                    .Where(r => r.Nombre.Contains(searchTerm, StringComparison.OrdinalIgnoreCase)
                            || (r.Codigo?.Contains(searchTerm, StringComparison.OrdinalIgnoreCase) == true)
                            )
                    .ToList();
            }


            // Total antes de la paginación
            var total = listMaquinas.Count();

            // Paginación
            var pagina = listMaquinas
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            // URL hardcodeada del API de imágenes
            const string imagenesBaseUrl = "https://localhost:7264";

      

            // Mapeo a DTO
            var registros = pagina.Select(entidad => new MaquinariaDto
            {
                id_bienes = entidad.id_bienes,
                Nombre = entidad.Nombre,
                Marca = entidad.Marca,
                Codigo = entidad.Codigo,
                
                Descripcion = entidad.Descripcion,

                Imagen = !string.IsNullOrEmpty(entidad.Imagen)
            ? $"{imagenesBaseUrl}{entidad.Imagen}"  // ← URL absoluta
            : $"{imagenesBaseUrl}/uploadsBien/ImagenBien/7d939c78-3164-4102-be82-80af1d98b4b9.jpg"  // ← Placeholder absoluto


            }).ToList();

            // Respuesta estándar
            return new PaginacionRespuesta<MaquinariaDto>
            {
                Registros = registros,
                Total = total
            };
        }

        public async Task<int> CreateMaquinariaSER(CreateBienesDto dto)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateNuevaMaquinaria(dto);
        }

    }
}
