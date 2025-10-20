using Microservicio_Inventarios_Bienes.Dtos;

namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    public interface IRecepcionBinesRepository
    {
        Task<IEnumerable<RecepcionBinesDto>> GetAllAsync();
        Task<IEnumerable<RecepcionBinesDto>> GetByBienIdAsync(int id);
        Task<RecepcionBinesDto?> GetSingleByBienIdAsync(int id);
        Task<int> CreateAsync(CreateRecepcionBinesDto dto, int idCategoria, int idAlmacen, string usuario);

        Task<bool> DeleteBienAsync(int id, string usuario);
        Task<bool> DeleteBienesAsync(List<int> ids, string usuario);
        Task<IEnumerable<RecepcionBinesDto>> BuscarBienSPAsync(string filtro);
        Task<List<RecepcionBinesDto>> GetStockBajoAsync(int? idAlmacen = null);
        Task<List<RecepcionBinesDto>> BuscarBienGlobalAsync(string searchTerm, bool filtrarStockBajo);
        Task<RecepcionBinesDto> RegistrarMasivoAsync(IFormFile file, string usuario);

        Task UpdateAsync(int idBien, UpdateRecepcionBinesDto dto, int idCategoria, int idAlmacen, string usuario);
        Task RevertirLoteAsync(Guid idLote, string usuario);
        Task<(List<RecepcionBinesDto> registros, int total)> GetRegistrosPaginadosAsync(
              int page,
              int pageSize,
              string? searchTerm,
              int? stockMinimo,
              DateTime? fechaInicio,
              DateTime? fechaFin,
              int? idAlmacen = null,
              List<int>? listaCategorias = null
          );

        //Task<bool> UpdateFotoAsync(int id, string fotoUrl);
        Task<bool> UpdateFotoAsync(int id, string? fotoUrl);
        Task<IEnumerable<Guid>> ObtenerLotesAsync();


    }
}
