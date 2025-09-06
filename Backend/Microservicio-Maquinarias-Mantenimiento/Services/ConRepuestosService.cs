using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class ConRepuestosService: IConRepuestosService
    {
        private readonly IConRepuestosRepository   _repository;

        public ConRepuestosService(IConRepuestosRepository rep)
        {
            _repository = rep;

        }
        public async Task<PagRespuestaDto<ConRepuestosDto>> PagConRepuestosSER(int page = 1,
            int pageSize = 10,
            string searchTerm = "",
            bool filtrarStockBajo = false) 
        {
            var listConRepuestos = await _repository.ListadoConRepuestosREPO();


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
            var total = listConRepuestos.Count();

            // Paginación
            var pagina = listConRepuestos
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToList();

            // Mapeo a DTO
            var registros = pagina.Select(entidad => new ConRepuestosDto
            {
                IdConRepuestos = entidad.IdConRepuestos,
                IdAsignacionBien = entidad.IdAsignacionBien,
                id_bienes = entidad.id_bienes,
                Cantidad = entidad.Cantidad,
                Fecha = entidad.Fecha,
                Observaciones = entidad.Observaciones
            }).ToList();

            // Respuesta estándar
            return new PagRespuestaDto<ConRepuestosDto>
            {
                Registros = registros,
                Total = total
            };



        }


    }
}
