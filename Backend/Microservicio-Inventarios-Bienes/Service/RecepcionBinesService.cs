using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Microservicio_Inventarios_Bienes.Service.IService;

namespace Microservicio_Inventarios_Bienes.Service
{
    public class RecepcionBinesService : IRecepcionBinesService
    {
        private readonly IRecepcionBinesRepository _repository;

        public RecepcionBinesService(IRecepcionBinesRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<RecepcionBinesDto>> GetAllAsync()
        {
            return await _repository.GetAllAsync();
        }

        public async Task<IEnumerable<RecepcionBinesDto>> GetByBienIdAsync(int id)
        {
            return await _repository.GetByBienIdAsync(id);
        }

        public async Task<RecepcionBinesDto?> GetSingleByBienIdAsync(int id)
        {
            return await _repository.GetSingleByBienIdAsync(id);
        }

        public async Task<int> CreateAsync(CreateRecepcionBinesDto dto, int idCategoria, int idAlmacen, string usuario)
        {
            return await _repository.CreateAsync(dto, idCategoria, idAlmacen, usuario);
        }



        public async Task<bool> DeleteAsync(int id, string usuario)
        {
            return await _repository.DeleteBienAsync(id , usuario);
        }

        public async Task<bool> DeleteBienesAsync(List<int> ids, string usuario)
        {
            return await _repository.DeleteBienesAsync(ids, usuario);
        }

        public async Task<IEnumerable<RecepcionBinesDto>> BuscarBienAsync(string filtro)
        {
            return await _repository.BuscarBienSPAsync(filtro); 
        }

        public async Task<List<RecepcionBinesDto>> GetStockBajoAsync(int? idAlmacen = null)
        {
            return await _repository.GetStockBajoAsync(
                idAlmacen
              
            );
        }


        public async Task<
            List<RecepcionBinesDto>> BuscarBienGlobalAsync(string searchTerm, bool filtrarStockBajo)
        {
            return await _repository.BuscarBienGlobalAsync(searchTerm, filtrarStockBajo);
        }


        public async Task<(List<RecepcionBinesDto> registros, int total)> GetRegistrosPaginadosAsync(
       int page,
       int pageSize,
       string? searchTerm,
       int? stockMinimo,
       DateTime? fechaInicio,
       DateTime? fechaFin,
       int? idAlmacen = null,
       List<int>? listaCategorias = null
   )
        {
            // Llamamos al repositorio pasándole los mismos parámetros
            return await _repository.GetRegistrosPaginadosAsync(
                page,
                pageSize,
                searchTerm,
                stockMinimo,
                fechaInicio,
                fechaFin,
                idAlmacen,
                listaCategorias
            );
        }







        public async Task UpdateAsync(int idBien, UpdateRecepcionBinesDto dto, int idCategoria, int idAlmacen, string usuario)
        {
            await _repository.UpdateAsync(idBien, dto, idCategoria, idAlmacen, usuario);
        }



        //public async Task<bool> UpdateFotoAsync(int id, string Imagen)
        //{
        //    var actualizado = await _repository.UpdateFotoAsync(id, Imagen);
        //    if (!actualizado)
        //        throw new KeyNotFoundException("El empleado que intentas actualizar no existe ❌");

        //    return true;
        //}

        public async Task<bool> UpdateFotoAsync(int id, string? imagen)
        {
            var actualizado = await _repository.UpdateFotoAsync(id, imagen);

            if (!actualizado)
                throw new KeyNotFoundException("El bien que intentas actualizar no existe ❌");

            return true;
        }




        public async Task<RecepcionBinesDto> RegistrarMasivoAsync(IFormFile file, string usuario)
        {
            if (file == null || file.Length == 0)
                throw new ArgumentException("El archivo está vacío.");

            // Llamamos al repositorio que tiene la lógica de registrar masivo
            return await _repository.RegistrarMasivoAsync(file, usuario);
        }

        public async Task RevertirLoteAsync(Guid idLote, string usuario)
        {
            if (idLote == Guid.Empty)
                throw new ArgumentException("El idLote no es válido.");

            // Llamamos al repositorio que tiene la lógica de revertir el lote
            await _repository.RevertirLoteAsync(idLote,  usuario);
        }

        public async Task<IEnumerable<Guid>> ObtenerLotesAsync()
        {
            return await _repository.ObtenerLotesAsync();
        }



    }


}
