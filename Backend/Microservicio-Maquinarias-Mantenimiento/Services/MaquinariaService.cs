using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using Microservicio_Maquinarias_Mantenimiento.Services.IServices;

namespace Microservicio_Maquinarias_Mantenimiento.Services
{
    public class MaquinariaService: IMaquinariaService
    {
        private readonly IMaquinariaRepository _repository;

        public MaquinariaService(IMaquinariaRepository rep) { 
            _repository = rep; 
        
        }

        public async Task<IEnumerable<MaquinariaDto>> GetOnlylistMaquinarias()
        {
            return await _repository.ListadoMaquinaria();
        }

        // ✅ Servicio paginado y filtrado
        
        public async Task<PaginacionRespuesta<MaquinariaDto>> PaginadoMaquinariasAsync(
            int page = 1,
            int pageSize = 5,
            string searchTerm = "")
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


            // Mapeo a DTO
            var registros = pagina.Select(entidad => new MaquinariaDto
            {
                id_bienes = entidad.id_bienes,
                Nombre = entidad.Nombre,
                Marca = entidad.Marca,
                Codigo = entidad.Codigo,
                
                Descripcion = entidad.Descripcion,

                Imagen = entidad.Imagen
        

            }).ToList();

            // Respuesta estándar
            return new PaginacionRespuesta<MaquinariaDto>
            {
                Registros = registros,
                Total = total
            };
        }

        public async Task<int> CreateMaquinariaSER(RegistroMaquinariaDto dto,string user)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateNuevaMaquinaria(dto,user);
        }

        public async Task<RegistroMaquinariaDto?> GetMaquinariaByIdSER(int id)
        {
            return await _repository.GetMaquinariaByIdREPO(id);
        }

        public async Task<bool> UpdateMaquinariaSER(int id, RegistroMaquinariaDto dto,string user)
        {
            return await _repository.UpdateMaquinariaREPO(id, dto,user);
        }


    }
}
