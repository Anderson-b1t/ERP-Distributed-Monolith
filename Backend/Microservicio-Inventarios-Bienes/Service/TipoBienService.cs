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
            => await _repository.GetAllAsync();

        public async Task<TipoBienDto?> GetByIdAsync(int id)
        {
            var tipoBien = await _repository.GetByIdAsync(id);
            if (tipoBien == null)
                throw new KeyNotFoundException("El tipo de bien no existe ❌");

            return tipoBien;
        }

        public async Task<int> CreateAsync(CreateTipoBienDto dto)
        {
            // 🚨 Posibles validaciones:
            // - Que no se duplique el nombre de TipoBien
            // - Que el nombre no esté vacío
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateTipoBienDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("El tipo de bien que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El tipo de bien que intentas eliminar no existe ❌");

            return true;
        }
    }
}
