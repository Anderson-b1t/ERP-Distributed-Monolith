using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.IService;

namespace Microservicio_Infraestructura.Service
{
    public class AreaService : IAreaService
    {
        private readonly IAreaRepository _areaRepository;

        public AreaService(IAreaRepository areaRepository)
        {
            _areaRepository = areaRepository;
        }

        public async Task<IEnumerable<AreaDto>> GetAllAsync()
        {
            return await _areaRepository.GetAllAsync();
        }

        public async Task<AreaDto?> GetByIdAsync(int id)
        {
            return await _areaRepository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(AreaDto area)
        {
            return await _areaRepository.CreateAsync(area);
        }

        public async Task<bool> UpdateAsync(AreaDto area)
        {
            return await _areaRepository.UpdateAsync(area);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _areaRepository.DeleteAsync(id);
        }
    }
}
