using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class MermaCampamentoService : IMermaCampamentoService
    {
        private readonly IMermaCampamentoRepository _repository;

        public MermaCampamentoService(IMermaCampamentoRepository repository)
        {
            _repository = repository;
        }

        // ✅ Insertar una merma
        public async Task<int> AddAsync(MermaCampamento merma)
        {
            if (merma.CantidadFaltante <= 0)
                throw new ArgumentException("La cantidad faltante debe ser mayor a cero.");

            return await _repository.AddAsync(merma);
        }

        // ✅ Obtener por Id
        public async Task<MermaCampamento?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }

        // ✅ Listar todas
        public async Task<IEnumerable<MermaCampamento>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        
        }

        public async Task<IEnumerable<MermaCampamento>> GetByAlmacenAsync(int idAlmacen)
        {
            return await _repository.GetByAlmacenAsync(idAlmacen);
        }

        public async Task<(IEnumerable<MermaCampamento> Data, int TotalRegistros)> BuscarMermasAsync(
            int? idAlmacen,
            string? nombreBien,
            DateTime? fechaInicio,
            DateTime? fechaFin,
            int page,
            int pageSize)
        {
            return await _repository.BuscarMermasAsync(
                idAlmacen,
                nombreBien,
                fechaInicio,
                fechaFin,
                page,
                pageSize
            );
        }




    }
}
