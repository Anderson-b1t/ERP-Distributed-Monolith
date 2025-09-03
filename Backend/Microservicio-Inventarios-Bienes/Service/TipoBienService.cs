namespace Microservicio_Inventarios_Bienes.Service
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repositories;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using Microservicio_Inventarios_Bienes.Service.IService;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public class TipoBienService : ITipoBienService
    {
        private readonly ITipoBienRepository _repository;

        public TipoBienService(ITipoBienRepository repository)
        {
            _repository = repository;
        }
        public async Task<IEnumerable<TipoBienDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<TipoBienDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<TipoBienDto> CreateAsync(CreateTipoBienDto dto) // 🔹 aquí
        {
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateTipoBienDto dto)
        {
            return await _repository.UpdateAsync(id, dto);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }
}
