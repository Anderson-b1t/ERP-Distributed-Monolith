using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class CombustibleService: ICombustibleService
    {
        private readonly ICombustibleRepository _repository;

        public CombustibleService(ICombustibleRepository rep)
        {
            _repository = rep;

        }
        public async Task<PagRespuestaDto<CombustibleDto>> PagCombustibleSER(int page = 1,
           int pageSize = 10,
           string searchTerm = "")
        {
            var listConCombustible = await _repository.ListadoCombustibleREPO();

            // Filtro por búsqueda
            if (!string.IsNullOrWhiteSpace(searchTerm))
            {
                listConCombustible = listConCombustible
                    .Where(r => r.Nombre.Contains(searchTerm, StringComparison.OrdinalIgnoreCase)
                            || (r.Codigo?.Contains(searchTerm, StringComparison.OrdinalIgnoreCase) == true)
                            )
                    .ToList();
            }

            // Total
            var total = listConCombustible.Count();

            // Paginación + Mapeo en un solo paso
            var registros = listConCombustible
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(entidad => new CombustibleDto
                {
                    IdCombustible = entidad.IdCombustible,
                    Nombre = entidad.Nombre,
                    Marca = entidad.Marca,
                    Codigo = entidad.Codigo,
                    Unidad = entidad.Unidad,
                    Descripcion = entidad.Descripcion,
                    Cantidad = entidad.Cantidad,
                    Imagen = entidad.Imagen,
                })
                .ToList();

        return new PagRespuestaDto<CombustibleDto>
        {
            Registros = registros,
            Total = total
        };

            //// Filtro por búsqueda
            //if (!string.IsNullOrWhiteSpace(searchTerm))
            //{
            //    listConCombustible = listConCombustible
            //        .Where(r => r.Nombre.Contains(searchTerm, StringComparison.OrdinalIgnoreCase)
            //                || (r.Codigo?.Contains(searchTerm, StringComparison.OrdinalIgnoreCase) == true)
            //                )
            //        .ToList();
            //}


            //// Total antes de la paginación
            //var total = listConCombustible.Count();

            //// Paginación
            //var pagina = listConCombustible
            //    .Skip((page - 1) * pageSize)
            //    .Take(pageSize)
            //    .ToList();

            //// Mapeo a DTO
            //var registros = pagina.Select(entidad => new CombustibleDto
            //{
            //    IdCombustible = entidad.IdCombustible,
            //    Nombre = entidad.Nombre,
            //    Marca = entidad.Marca,
            //    Codigo = entidad.Codigo,
            //    Unidad = entidad.Unidad,
            //    Descripcion=entidad.Descripcion,
            //    Cantidad= entidad.Cantidad,
            //    Imagen=entidad.Imagen,
            //}).ToList();

            //// Respuesta estándar
            //return new PagRespuestaDto<CombustibleDto>
            //{
            //    Registros = registros,
            //    Total = total
            //};



        }
    }
}
