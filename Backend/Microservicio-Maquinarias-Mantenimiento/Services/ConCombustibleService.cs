using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class ConCombustibleService: IConCombustibleService
    {
        private readonly IConCombustibleRepository _repository;

        public ConCombustibleService(IConCombustibleRepository rep)
        {
            _repository = rep;

        }
        public async Task<PagRespuestaDto<ConCombustibleDto>> PagConConCombustibleSER(int page = 1,
           int pageSize = 10,
           string searchTerm = "",
           bool filtrarStockBajo = false)
        {
            var listConCombustible = await _repository.ListadoConCombustibleREPO();


            // Filtro por búsqueda
            //if (!string.IsNullOrWhiteSpace(searchTerm))
            //{
            //    listConRepuestos = listConRepuestos
            //        .Where(r => r.Nombre.Contains(searchTerm, StringComparison.OrdinalIgnoreCase)
            //                || (r.Codigo?.Contains(searchTerm, StringComparison.OrdinalIgnoreCase) == true)
            //                )
            //        .ToList();
            //}


            // Total antes de la paginación
            var total = listConCombustible.Count();

            // Paginación
            var pagina = listConCombustible
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            // Mapeo a DTO
            var registros = pagina.Select(entidad => new ConCombustibleDto
            {
                IdConCombustible = entidad.IdConCombustible,
                IdAsignacionBien = entidad.IdAsignacionBien,
                id_bienes = entidad.id_bienes,
                CantidadAsignada = entidad.CantidadAsignada,
                Fecha = entidad.Fecha,
                Ruta=entidad.Ruta,
                Observaciones = entidad.Observaciones
            }).ToList();

            // Respuesta estándar
            return new PagRespuestaDto<ConCombustibleDto>
            {
                Registros = registros,
                Total = total
            };



        }
    }
}
