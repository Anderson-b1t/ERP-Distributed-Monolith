using Microservicio_Inventarios_Bienes.DTOs;
using Microservicio_Inventarios_Bienes.Repositories;

namespace Microservicio_Inventarios_Bienes.Services
{
    public class BienesService : IBienesService
    {
        private readonly IBienesRepository _repository;

        public BienesService(IBienesRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<BienesDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<BienesDto?> GetByIdAsync(int id)
        {
            var bien = await _repository.GetByIdAsync(id);
            if (bien == null)
                throw new KeyNotFoundException("El bien solicitado no existe ❌");

            return bien;
        }

        public async Task<int> CreateAsync(CreateBienesDto dto , int idAlmacen)
        {
            // Aquí podrías agregar validaciones adicionales
            return await _repository.CreateAsync(dto, idAlmacen);
        }

        public async Task<bool> UpdateAsync(int id, UpdateBienesDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("El bien que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El bien que intentas eliminar no existe ❌");

            return true;
        }
    }
}
