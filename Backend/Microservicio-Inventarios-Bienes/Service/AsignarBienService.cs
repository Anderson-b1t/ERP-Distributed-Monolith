namespace Microservicio_Inventarios_Bienes.Service
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
    using Microservicio_Inventarios_Bienes.Repositories;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using Microservicio_Inventarios_Bienes.Service.IService;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public class AsignarBienService : IAsignarBienService
    {
        private readonly IAsignarBienRepository _repository;
        private readonly IBienesRepository _bienesRepository;

        public AsignarBienService(IAsignarBienRepository repository, IBienesRepository bienesRepository)
        {
            _repository = repository;
            _bienesRepository = bienesRepository;
        }

        public async Task<IEnumerable<AsignarBienDto>> GetAllAsync()
            => await _repository.GetAllAsync();

        public async Task<AsignarBienDto?> GetByIdAsync(int id)
        {
            var asignacion = await _repository.GetByIdAsync(id);
            if (asignacion == null)
                throw new KeyNotFoundException("La asignación no existe ❌");

            return asignacion;
        }

        public async Task<int> CreateAsync(CreateAsignarBienDto dto)
        {
            // Lógica de negocio: validar stock y tipo de bien
            var bien = await _bienesRepository.GetByIdAsync(dto.Id_Bienes);
            if (bien == null)
                throw new KeyNotFoundException("El bien no existe ❌"); // → 404

            if (bien.CantidadTotal.HasValue && dto.CantidadEntregada > bien.CantidadTotal.Value)
                throw new InvalidOperationException("No hay suficiente stock para asignar ⚠️"); // → 409

            if (bien.Id_TipoBien == 2 && !dto.FechaDevolucion.HasValue)
                throw new ArgumentException("Se requiere fecha de devolución para este tipo de bien 📅"); // → 400

            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateAsignarBienDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("La asignación que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("La asignación que intentas eliminar no existe ❌");

            return true;
        }
    }
}
