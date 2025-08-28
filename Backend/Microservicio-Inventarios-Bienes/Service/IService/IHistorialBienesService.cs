namespace Microservicio_Inventarios_Bienes.Service.IService
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using System;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public interface IHistorialBienesService
    {
        Task<IEnumerable<HistorialBienesDto>> GetAllAsync();
        Task<IEnumerable<HistorialBienesDto>> GetByBienIdAsync(int idBien);
        Task<IEnumerable<HistorialBienesDto>> GetByFechaRangeAsync(DateTime fechaInicio, DateTime fechaFin);
    }

}
