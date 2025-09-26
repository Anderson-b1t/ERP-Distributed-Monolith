namespace Microservicio_Inventarios_Bienes.Service.IService
{
    using Microservicio_Inventarios_Bienes.Dtos;

    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IAsignarBienService
    {
        Task<IEnumerable<AsignarBienDto>> GetAllAsync();
        Task<AsignarBienDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateAsignarBienDto dto, string usuario);
        Task<int> CreateAsyncCampamento(CreateAsignarBienDto dto, string usuario, int idalmacen);

        Task<bool> UpdateAsync(int id, UpdateAsignarBienDto dto, string usuario);
        Task<bool> DeleteAsync(int id, string usuario);
        Task<bool> AsignarBienesAAlmacenAsync(
        int idBien,
        int idAlmacenOrigen,
        int idAlmacenDestino,
        int cantidad,
        string usuario,
        int idEmpleado,
        int idArea,
        string? observacion = null
    );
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

        Task<(List<AsignarBienDto> registros, int total)> GetAsignacionesPaginadasAsync(
            int page,
            int pageSize,
            int? idAlmacen,
            string? searchTerm = "",
            DateTime? fechaInicio = null,
            DateTime? fechaFin = null
        );


    }

}
