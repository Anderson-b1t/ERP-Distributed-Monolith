using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.IService;

namespace Microservicio_Infraestructura.Service
{
    public class LocalService : ILocalService
    {
        private readonly ILocalRepository _repository;

        public LocalService(ILocalRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<LocalDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<LocalDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(LocalDto dto)
        {
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(LocalDto dto)
        {
            return await _repository.UpdateAsync(dto);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }
}
