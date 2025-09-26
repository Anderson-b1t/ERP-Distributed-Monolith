using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class ControlStockCategoriaService : IControlStockCategoriaService
    {
        private readonly IControlStockCategoriaRepository _repository;

        public ControlStockCategoriaService(IControlStockCategoriaRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<ControlStockCategoriaDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<ControlStockCategoriaDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(CreateControlStockCategoriaDto dto)
        {
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateControlStockCategoriaDto dto)
        {
            return await _repository.UpdateAsync(id, dto);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }

        public async Task<ControlStockCategoriaDto?> GetUltimaPorAlmacenAsync(int idAlmacen)
        {
            var todas = await _repository.GetAllAsync();

            return todas
                .Where(c => idAlmacen == 0 ? c.IdAlmacen == 0 : c.IdAlmacen == idAlmacen)
                .OrderByDescending(c => c.FechaCreacion)
                .FirstOrDefault();
        }

    }
}
