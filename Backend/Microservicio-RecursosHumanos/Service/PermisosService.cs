using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Service.IService;


namespace Microservicio_RecursosHumanos.Services
{
    public class PermisosService : IPermisosService
    {
        private readonly IPermisosRepository _repository;

        public PermisosService(IPermisosRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<PermisosDto>> GetAllAsync()
            => await _repository.GetAllAsync();

        public async Task<PermisosDto?> GetByIdAsync(int id)
        {
            var permiso = await _repository.GetByIdAsync(id);
            if (permiso == null)
                throw new KeyNotFoundException("El permiso no existe ❌");

            return permiso;
        }

        public async Task<int> CreateAsync(CreatePermisoDto dto)
        {
          
            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdatePermisoDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("El permiso que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El permiso que intentas eliminar no existe ❌");

            return true;
        }
    }
}
