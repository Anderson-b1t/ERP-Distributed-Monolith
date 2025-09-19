using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class BienesSedeAlmacenService: IBienesSedeAlmacenService
    {
        private readonly IBienesSedeAlmacenRepository _repository;

        public BienesSedeAlmacenService(IBienesSedeAlmacenRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<BienesSedeAlmacenDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<BienesSedeAlmacenDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(CreateBienesSedeAlmacenDto dto)
        {
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(UpdateBienesSedeAlmacenDto dto, string usuario)
        {
            return await _repository.UpdateAsync(dto,usuario);
        }

        public async Task<bool> DeleteAsync(int id, string usuario)
        {
            return await _repository.DeleteAsync(id,usuario);
        }

        public async Task<IEnumerable<BienesSedeAlmacenDto>> GetByAlmacenAsync(int idAlmacen)
        {
            return await _repository.GetByAlmacenAsync(idAlmacen);
        }

        public async Task<PagedResult<BienesSedeAlmacenDto>> GetPagedAsync(
    string? searchTerm, int? idAlmacen, DateTime? fechaInicio, DateTime? fechaFin, int page, int pageSize)
        {
            return await _repository.GetPagedAsync(searchTerm, idAlmacen, fechaInicio, fechaFin, page, pageSize);
        }


      public async  Task<PagedResult<BienesSedeAlmacenDto>> GetPagedConfirmadosAsync(
     string? searchTerm, int? idAlmacen, DateTime? fechaInicio, DateTime? fechaFin, int page, int pageSize)
        {
            return await _repository.GetPagedConfirmadosAsync(searchTerm, idAlmacen, fechaInicio, fechaFin, page, pageSize);
        }
    }
}
