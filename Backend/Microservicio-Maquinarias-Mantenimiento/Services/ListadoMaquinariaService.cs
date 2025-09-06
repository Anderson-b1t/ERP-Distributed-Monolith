using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class ListadoMaquinariaService: IListadoMaquinariaService
    {
        private readonly IMaquinariaRepository _reporsitory;

        public ListadoMaquinariaService(IMaquinariaRepository rep) { 
            _reporsitory = rep; 
        
        }

        public async Task<IEnumerable<MaquinariaDto>> GetOnlylistMaquinarias()
        {
            return await _reporsitory.ListadoMaquinaria();
        }

        // ✅ Servicio paginado y filtrado
        public async Task<PaginacionRespuesta<MaquinariaDto>> PaginadoMaquinariasAsync(
            int page = 1,
            int pageSize = 10,
            string searchTerm = "",
            bool filtrarStockBajo = false)
        {

            var listMaquinas =  await _reporsitory.ListadoMaquinaria();
                

            // Filtro por búsqueda
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                listMaquinas = listMaquinas
                    .Where(r => r.Nombre.Contains(searchTerm, StringComparison.OrdinalIgnoreCase)
                            || (r.Codigo?.Contains(searchTerm, StringComparison.OrdinalIgnoreCase) == true)
                            )
                    .ToList();
            }

            //Filtro por stock bajo
            //if (filtrarStockBajo)
            //{
            //    listMaquinas = listMaquinas
            //        .Where(r => r.CantidadTotal < 10)
            //        .ToList();
            //}

            // Total antes de la paginación
            var total = listMaquinas.Count();

            // Paginación
            var pagina = listMaquinas
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            // Mapeo a DTO
            var registros = pagina.Select(entidad => new MaquinariaDto
            {
                Id_Bienes = entidad.Id_Bienes,
                Nombre = entidad.Nombre,
                Marca = entidad.Marca,
                Codigo = entidad.Codigo,
                Imagen = entidad.Imagen,
                Descripcion = entidad.Descripcion,
                ImagenBase64 = entidad.ImagenBase64,}).ToList();

            // Respuesta estándar
            return new PaginacionRespuesta<MaquinariaDto>
            {
                Registros = registros,
                Total = total
            };
        }
    }
}
