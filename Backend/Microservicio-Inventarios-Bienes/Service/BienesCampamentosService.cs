using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class BienesCampamentosService : IBienesCampamentosService
    {
        private readonly IBienesCampamentosRepository _repository;

        public BienesCampamentosService(IBienesCampamentosRepository repository)
        {
            _repository = repository;
        }



        public async Task<(List<BienesCampamentosDto> registros, int total)> GetRegistrosPaginadosAsync(
     int page,
     int pageSize,
     int idAlmacen,
     string? searchTerm = "",
     bool filtrarStockBajo = false
 )
        {
            // Llamamos al repositorio con todos los parámetros, incluyendo idAlmacen
            return await _repository.GetRegistrosPaginadosAsync(
                page,
                pageSize,
                idAlmacen,
                searchTerm,
                filtrarStockBajo
              
            );
        }


        public async Task<IEnumerable<BienesCampamentosDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<BienesCampamentosDto?> GetByIdAsync(int idBc)
        {
            return await _repository.GetByIdAsync(idBc);
        }

        public async Task<bool> DeleteAsync(int idBc, string usuario)
        {
            return await _repository.DeleteAsync(idBc, usuario);
        }

        public async Task<List<BienesCampamentosDto>> GetStockBajoAsync(int? idAlmacen = null)
        {
            return await _repository.GetStockBajoAsync(idAlmacen);
        }
    }
}
