namespace Microservicio_Inventarios_Bienes.Service
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repositories;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using Microservicio_Inventarios_Bienes.Service.IService;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public class MovimientosStockService : IMovimientosStockService
    {
        private readonly IMovimientosStockRepository _repository;

        public MovimientosStockService(IMovimientosStockRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<MovimientosStockDto>> GetAllAsync()
            => await _repository.GetAllAsync();

        public async Task<MovimientosStockDto?> GetByIdAsync(int id)
        {
            var movimiento = await _repository.GetByIdAsync(id);
            if (movimiento == null)
                throw new KeyNotFoundException("El movimiento de stock no existe ❌");

            return movimiento;
        }

        public async Task<int> CreateAsync(CreateMovimientosStockDto dto)
        {
            // 🚨 Aquí podrías agregar lógica adicional, ej:
            // - Validar que Id_Bienes exista
            // - Validar que Id_Almacen exista
            // - Si es tipo 'Salida', verificar que el stock sea suficiente

            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateMovimientosStockDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("El movimiento de stock que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El movimiento de stock que intentas eliminar no existe ❌");

            return true;
        }
    }
}
