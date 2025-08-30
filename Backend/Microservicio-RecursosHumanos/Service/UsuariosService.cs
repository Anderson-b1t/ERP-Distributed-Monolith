using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.IRepository;
using Microservicio_Inventarios_Bienes.IServices;
using Microservicio_RecursosHumanos.Dtos;
using BCrypt.Net;

namespace Microservicio_Inventarios_Bienes.Services
{
    public class UsuariosService : IUsuariosService
    {
        private readonly IUsuariosRepository _repository;

        public UsuariosService(IUsuariosRepository repository)
        {
            _repository = repository;
        }

        public Task<IEnumerable<UsuariosDto>> GetAllAsync()
        {
            return _repository.GetAllAsync();
        }

        public Task<UsuariosDto?> GetByIdAsync(int id)
        {
            return _repository.GetByIdAsync(id);
        }

        public Task<int> CreateAsync(CreateUsuarioDto dto)
        {
            return _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateUsuarioDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("El registro que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El registro que intentas eliminar no existe ❌");

            return true;
        }

        public Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto)
        {
            return _repository.AuthenticateAsync(dto);
        }
    }
}
