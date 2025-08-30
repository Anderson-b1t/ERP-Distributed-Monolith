using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_RecursosHumanos.Dtos;

namespace Microservicio_Inventarios_Bienes.IRepository
{
    public interface IUsuariosRepository
    {
        Task<IEnumerable<UsuariosDto>> GetAllAsync();
        Task<UsuariosDto?> GetByIdAsync(int id);
        Task<int> CreateAsync(CreateUsuarioDto dto);
        Task<bool> UpdateAsync(int id, UpdateUsuarioDto dto);
        Task<bool> DeleteAsync(int id);

        Task<LoguinResponseDto?> AuthenticateAsync(LoguinRequestDto dto);
    }

}
