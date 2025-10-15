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
           int pageSize = 5,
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
        }

        public async Task<IEnumerable<CombustibleDto>> SoloListadoCombustibleSER() { 
            return await _repository.ListadoCombustibleREPO();

        }

        public async Task<int> CreateRegConCombustibleSER(RegConCombustibleDto dto, string user)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateNewRegConCombustible(dto, user);
        }

        public async Task<PagRespuestaDto<ConCombustibleDto>> PagConCombustibleSER(int page,
       int pageSize,
       string searchTerm, DateTime? fechaInicio , DateTime? fechaFin )
        {
            return await _repository.ListPagConCombustible(page,pageSize,searchTerm,fechaInicio , fechaFin );
        }

        public async Task<IEnumerable<ConCombustibleDto>> GetConCombustibleFiltradosParaExportarSER(
     string searchTerm, DateTime? fechaInicio, DateTime? fechaFin)
        {
            var registros = await _repository.GetConCombustibleFiltradosParaExportarREPO(searchTerm, fechaInicio, fechaFin);
            return registros;
        }

    }
}
