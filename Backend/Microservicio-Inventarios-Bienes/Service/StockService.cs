namespace Microservicio_Inventarios_Bienes.Service
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repositories;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using Microservicio_Inventarios_Bienes.Service.IService;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public class StockService : IStockService
    {
        private readonly IStockRepository _repository;

        public StockService(IStockRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<StockDto>> GetAllAsync()
            => await _repository.GetAllAsync();

        public async Task<StockDto?> GetByIdAsync(int id)
        {
            var stock = await _repository.GetByIdAsync(id);
            if (stock == null)
                throw new KeyNotFoundException("El registro de stock no existe ❌");

            return stock;
        }

        public async Task<StockDto?> GetByBienIdAsync(int idBien)
        {
            var stock = await _repository.GetByBienIdAsync(idBien);
            if (stock == null)
                throw new KeyNotFoundException("No existe stock para este bien ❌");

            return stock;
        }

        public async Task<int> CreateAsync(CreateStockDto dto)
        {
            // 🚨 Aquí podrías validar:
            // - Que el Id_Bienes exista
            // - Que el Id_Almacen exista
            // - Que no se duplique stock del mismo bien en el mismo almacén

            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateStockAsync(int idStock, UpdateStockDto dto, string usuario)
        {
            var actualizado = await _repository.UpdateStockAsync(idStock, dto,usuario);
            if (!actualizado)
                throw new KeyNotFoundException("El registro de stock que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El registro de stock que intentas eliminar no existe ❌");

            return true;
        }
    }
}
