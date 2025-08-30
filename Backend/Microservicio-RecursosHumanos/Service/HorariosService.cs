using Microservicio_RecursosHumanos.Dtos;
using Microservicio_RecursosHumanos.Repository.IRepository;
using Microservicio_RecursosHumanos.Repository.Repository;
using Microservicio_RecursosHumanos.Service.IService;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace Microservicio_RecursosHumanos.Services
{
    public class HorariosService : IHorariosService
    {
        private readonly IHorariosRepository _repository;

        public HorariosService(IHorariosRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<HorarioDto>> GetAllAsync()
            => await _repository.GetAllAsync();

        public async Task<HorarioDto?> GetByIdAsync(int id)
        {
            var horario = await _repository.GetByIdAsync(id);
            if (horario == null)
                throw new KeyNotFoundException("El horario no existe ❌");

            return horario;
        }

        public async Task<int> CreateAsync(CreateHorarioDto dto)
        {
            // 🚨 Podrías validar:
            // - Que el IdEmpleado exista
            // - Que no haya solapamiento de horarios

            return await _repository.CreateAsync(dto);
        }

        public async Task<bool> UpdateAsync(int id, UpdateHorarioDto dto)
        {
            var actualizado = await _repository.UpdateAsync(id, dto);
            if (!actualizado)
                throw new KeyNotFoundException("El horario que intentas actualizar no existe ❌");

            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var eliminado = await _repository.DeleteAsync(id);
            if (!eliminado)
                throw new KeyNotFoundException("El horario que intentas eliminar no existe ❌");

            return true;
        }
    }
}
