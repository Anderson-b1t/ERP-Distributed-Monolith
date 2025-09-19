using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Service.IService
{
    public interface IBienesCampamentosService
    {
      
        Task<IEnumerable<BienesCampamentosDto>> GetAllAsync();
        Task<BienesCampamentosDto?> GetByIdAsync(int idBc);
        Task<bool> DeleteAsync(int idBc, string usuario);

        Task<(List<BienesCampamentosDto> registros, int total)> GetRegistrosPaginadosAsync(
  int page,
  int pageSize,
  int idAlmacen,
  string? searchTerm = "",
  bool filtrarStockBajo = false
);
    }
}
