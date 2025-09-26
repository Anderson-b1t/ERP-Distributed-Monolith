namespace Microservicio_Inventarios_Bienes.Service
{
    using Microservicio_Inventarios_Bienes.Dtos;
    using Microservicio_Inventarios_Bienes.Models;
    using Microservicio_Inventarios_Bienes.Repositories;
    using Microservicio_Inventarios_Bienes.Repository;
    using Microservicio_Inventarios_Bienes.Repository.IRepository;
    using Microservicio_Inventarios_Bienes.Service.IService;
    using System.Collections.Generic;
    using System.Threading.Tasks;

    public class AsignarBienService : IAsignarBienService
    {
        private readonly IAsignarBienRepository _repository;
        private readonly IBienesRepository _bienesRepository;
        private readonly IStockRepository _stockRepository;

      

        private readonly IStockCampamentoRepository _stockCampamentoRepository;
        // Para obtener IdEmpleado e IdArea

        public AsignarBienService(
            IAsignarBienRepository repository,
            IBienesRepository bienesRepository,
            IStockRepository stockRepository,
            IStockCampamentoRepository stockCampamentoRepository
          )
        {
            _repository = repository;
            _bienesRepository = bienesRepository;
            _stockRepository = stockRepository;

            _stockCampamentoRepository=stockCampamentoRepository;
        }

        public async Task<IEnumerable<AsignarBienDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<AsignarBienDto?> GetByIdAsync(int id)
        {
            return await _repository.GetByIdAsync(id);
        }



     

        public async Task<int> CreateAsync(CreateAsignarBienDto dto, string usuario)
        {
          
            var bien = await _bienesRepository.GetByIdAsync(dto.IdBienes);
            if (bien == null)
                throw new KeyNotFoundException("El bien especificado no existe.");

            // 2️⃣ Validar stock disponible en el almacén de origen
            var stock = await _stockRepository.GetByBienIdAsync(dto.IdBienes);
            if (stock == null || stock.Cantidad < dto.CantidadEntregada)
                throw new InvalidOperationException("No hay suficiente stock disponible para este bien en el almacén seleccionado.");

            
            return await _repository.CreateAsync(dto, usuario);
        }


       public async Task<int> CreateAsyncCampamento(CreateAsignarBienDto dto, string usuario, int idalmacen)
        {
            var bien = await _bienesRepository.GetByIdAsync(dto.IdBienes);
            if (bien == null)
                throw new KeyNotFoundException("El bien especificado no existe.");

          
            // 2️⃣ Validar stock disponible en el almacén de origen
            var stockcampemento = await _stockCampamentoRepository.GetStockPorBienAsync(dto.IdBienes,idalmacen);
            if (stockcampemento == null || stockcampemento.Cantidad < dto.CantidadEntregada)
                throw new InvalidOperationException("No hay suficiente stock disponible para este bien en el almacén seleccionado.");


            return await _repository.CreateAsyncCampamento(dto, usuario,idalmacen);

        }

        public async Task<bool> UpdateAsync(int id, UpdateAsignarBienDto dto, string usuario)
        {

            return await _repository.UpdateAsync(id, dto, usuario);
        }


        public async Task<bool> DeleteAsync(int id, string usuario)
        {
        
            return await _repository.DeleteAsync(id, usuario);
        }



        public async Task<bool> AsignarBienesAAlmacenAsync(
       int idBien,
       int idAlmacenOrigen,
       int idAlmacenDestino,
       int cantidad,
       string usuario,
       int idEmpleado,
       int idArea,
       string? observacion = null
   )
        {
           
            var stockList = await _stockRepository.GetByBienIdAsync(idBien);
            var stockDisponible = stockList?.Cantidad ?? 0;

            if (stockDisponible < cantidad)
                throw new InvalidOperationException("No hay suficiente stock disponible para asignar.");

            return await _repository.AsignarBienesAAlmacenAsync(
                idBien,
                idAlmacenOrigen,
                idAlmacenDestino,
                cantidad,
                usuario,
                idEmpleado,
                idArea,
                observacion
            );
        }


        public async Task<bool> TransferirBienesEnBloqueAsync(
      TransferirBienesDto dto,
      string usuario,
      int idEmpleado,
      int idArea)
        {
            // Validaciones individuales opcionales
            foreach (var item in dto.Bienes)
            {
                var stock = await _stockRepository.GetByBienIdAsync(item.IdBien);
                if (stock == null || stock.Cantidad < item.Cantidad)
                    throw new InvalidOperationException($"Stock insuficiente para el bien {item.IdBien}");
            }

            // Llamar al repositorio que ejecuta SP con rollback
            return await _repository.TransferirBienesEnBloqueAsync(dto, usuario, idArea,idEmpleado);
        }


        public async Task<PagedResponse<AsignarBienDto>> GetPagedAsync(
              string? search,
              DateTime? fechaInicio,
              DateTime? fechaFin,
              int page,
              int pageSize)
        {
            return await _repository.GetPagedAsync(search, fechaInicio, fechaFin, page, pageSize);
        }


        public async Task<(List<AsignarBienDto> registros, int total)> GetAsignacionesPaginadasAsync(
        int page,
        int pageSize,
        int? idAlmacen,   
        string? searchTerm = "",
        DateTime? fechaInicio = null,
        DateTime? fechaFin = null
    )
        {
            return await _repository.GetAsignacionesPaginadasAsync(
                page,
                pageSize,
                idAlmacen,
                searchTerm,
                fechaInicio,
                fechaFin
            );
        }



    }
}
