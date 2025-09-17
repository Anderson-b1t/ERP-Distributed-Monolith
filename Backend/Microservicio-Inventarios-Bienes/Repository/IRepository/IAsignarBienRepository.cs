namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IAsignarBienRepository
    {
        Task<IEnumerable<AsignarBienDto>> GetAllAsync();
        Task<AsignarBienDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateAsignarBienDto dto, string usuario);
        Task<bool> UpdateAsync(int id, UpdateAsignarBienDto dto, string usuario);
        Task<bool> DeleteAsync(int id, string usuario);
        Task<bool> AsignarBienesAAlmacenAsync(
         int idBien,
         int idAlmacenOrigen,
         int idAlmacenDestino,
         int cantidad,
         string usuario,
         int idEmpleado,
         int idArea);

        Task<bool> TransferirBienesEnBloqueAsync(
       TransferirBienesDto dto,
       string usuario,
       int idEmpleado,
       int idArea);
        Task<PagedResponse<AsignarBienDto>> GetPagedAsync(
    string? search,
    DateTime? fechaInicio,
    DateTime? fechaFin,
    int page,
    int pageSize);


    }

}
