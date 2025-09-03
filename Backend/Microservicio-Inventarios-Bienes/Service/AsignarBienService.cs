namespace Microservicio_Inventarios_Bienes.Service
{
    using Microservicio_Inventarios_Bienes.Service.IService;
    using Microservicio_Inventarios_Bienes.Repositories;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.DTOs;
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
        {
            return await _repository.GetAllAsync();
        }

        public async Task<AsignarBienDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        public async Task<int> CreateAsync(CreateAsignarBienDto dto)
        {
            // 🔹 Aquí podrías validar que el Bien exista antes de asignarlo
            var bien = await _bienesRepository.GetByIdAsync(dto.Id_Bienes);
            if (bien == null)
            {
                throw new KeyNotFoundException("El bien especificado no existe.");
            }

            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateAsignarBienDto dto)
        {
            return await _repository.UpdateAsync(id, dto);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }
    }
}
