namespace Microservicio_Inventarios_Bienes.Service
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repositories;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using Microservicio_Inventarios_Bienes.Service.IService;
    using System;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public class HistorialBienesService : IHistorialBienesService
    {
        private readonly IHistorialBienesRepository _repository;

        public HistorialBienesService(IHistorialBienesRepository repository)
        {
            _repository = repository;
        }

        public Task<IEnumerable<HistorialBienesDto>> GetAllAsync() => _repository.GetAllAsync();

        public Task<IEnumerable<HistorialBienesDto>> GetByBienIdAsync(int idBien) => _repository.GetByBienIdAsync(idBien);

        public Task<IEnumerable<HistorialBienesDto>> GetByFechaRangeAsync(DateTime fechaInicio, DateTime fechaFin) =>
            _repository.GetByFechaRangeAsync(fechaInicio, fechaFin);

        public async Task<(IEnumerable<HistorialBienesDto> registros, int total)> GetPaginadoAsync(
                int page, int pageSize,
                string? searchTerm, string? operacion,
                DateTime? fechaInicio, DateTime? fechaFin)
        {
            return await _repository.GetPaginadoAsync(page, pageSize, searchTerm, operacion, fechaInicio, fechaFin);
        }


    }

}
