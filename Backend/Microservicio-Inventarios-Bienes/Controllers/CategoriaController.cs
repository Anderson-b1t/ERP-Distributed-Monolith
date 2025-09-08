using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.DTOs;
using Microservicio_Inventarios_Bienes.Service.IService;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Microservicio_Inventarios_Bienes.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class CategoriaController : ControllerBase
    {
        private readonly ICategoriaService _service;

        public CategoriaController(ICategoriaService service)
        {
            _service = service;
        }

        // GET: api/Categoria
        [HttpGet]
        public async Task<IEnumerable<CategoriaDto>> GetAll()
            => await _service.GetAllAsync();

        // GET: api/Categoria/5
        [HttpGet("{id}")]
        public async Task<CategoriaDto?> GetById(int id)
     => await _service.GetByIdAsync(id);

        // ❌ si no existe → el service lanza KeyNotFoundException → middleware responde 404

        // POST: api/Categoria
        [HttpPost]
        public async Task<int> Create([FromBody] CreateCategoriaDto dto)
            => await _service.CreateAsync(dto);
        // middleware devuelve { success, message, data = id }

        // PUT: api/Categoria/5
        [HttpPut("{id}")]
        public async Task Update(int id, [FromBody] UpdateCategoriaDto dto)
            => await _service.UpdateAsync(id, dto);
        // si no existe → KeyNotFoundException → middleware responde 404
        // si ok → middleware intercepta 204 y devuelve JSON con success

        // DELETE: api/Categoria/5
        [HttpDelete("{id}")]
        public async Task Delete(int id)
            => await _service.DeleteAsync(id);
        // middleware convierte 204 → { success = true, message = "Registro eliminado correctamente ✅" }

        // GET: api/Categoria/tiene-bienes/20
        [HttpGet("tiene-bienes/{idCategoria}")]
        public async Task<bool> TieneBienesAsociados(int idCategoria)
            => await _service.TieneBienesAsociadosAsync(idCategoria);
    }
}
