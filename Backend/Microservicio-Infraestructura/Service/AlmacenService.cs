using Microservicio_Infraestructura.Dto;
using Microservicio_Infraestructura.IRepository;
using Microservicio_Infraestructura.IService;
using Microservicio_Infraestructura.Repository;

namespace Microservicio_Infraestructura.Service
{
    public class AlmacenService : IAlmacenService
    {
        private readonly IAlmacenRepository _almacenRepository;

        public AlmacenService(IAlmacenRepository almacenRepository)
        {
            _almacenRepository = almacenRepository;
        }

        public async Task<IEnumerable<AlmacenDto>> GetAllAsync()
        {
            return await _almacenRepository.GetAllAsync();
        }

        public async Task<AlmacenDto?> GetByIdAsync(int id)
        {
            return await _almacenRepository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(AlmacenDto almacen)
        {
            return await _almacenRepository.CreateAsync(almacen);
        }

        public async Task<bool> UpdateAsync(AlmacenDto almacen)
        {
            return await _almacenRepository.UpdateAsync(almacen);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _almacenRepository.DeleteAsync(id);
        }


        public async Task<IEnumerable<AlmacenDto>> GetAlmacenesCampamentosAsync() { 

                 return await _almacenRepository.GetAlmacenesCampamentosAsync();
    }
}
}
