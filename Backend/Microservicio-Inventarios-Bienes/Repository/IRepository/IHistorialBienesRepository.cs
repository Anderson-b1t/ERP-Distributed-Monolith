namespace Microservicio_Inventarios_Bienes.Repository.IRepository
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IHistorialBienesRepository
    {
        Task<IEnumerable<HistorialBienesDto>> GetAllAsync();
        Task<IEnumerable<HistorialBienesDto>> GetByBienIdAsync(int idBien);
        Task<IEnumerable<HistorialBienesDto>> GetByFechaRangeAsync(DateTime fechaInicio, DateTime fechaFin);
    }

}
