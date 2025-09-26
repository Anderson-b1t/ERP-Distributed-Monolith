using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Dapper;
using Microservicio_Inventarios_Bienes.Data;
using Microservicio_Inventarios_Bienes.Dtos;
using Microservicio_Inventarios_Bienes.Models;
using Microservicio_Inventarios_Bienes.Repository.IRepository;
using Newtonsoft.Json;

namespace Microservicio_Inventarios_Bienes.Repository
{
    public class ControlStockCategoriaRepository : IControlStockCategoriaRepository
    {
        private readonly DapperContext _context;

        public ControlStockCategoriaRepository(DapperContext context)
        {
            _context = context;
        }

        public async Task<IEnumerable<ControlStockCategoriaDto>> GetAllAsync()
        {
            var query = @"
                SELECT 
                    id_control_stock AS IdControlStock,
                    id_almacen AS IdAlmacen,
                    cantidad_minima AS CantidadMinima,
                    lista_categorias AS ListaCategoriasJson,
                    fecha_creacion AS FechaCreacion
                FROM ControlStockCategoria
            ";

            using var connection = _context.CreateConnection();
            var data = await connection.QueryAsync<ControlStockCategoria>(query);

            var result = new List<ControlStockCategoriaDto>();
            foreach (var item in data)
            {
                result.Add(new ControlStockCategoriaDto
                {
                    IdControlStock = item.IdControlStock,
                    IdAlmacen = item.IdAlmacen,
                    CantidadMinima = item.CantidadMinima,
                    ListaCategorias = !string.IsNullOrEmpty(item.ListaCategoriasJson)
                        ? JsonConvert.DeserializeObject<List<int>>(item.ListaCategoriasJson) ?? new List<int>()
                        : new List<int>(),
                    FechaCreacion = item.FechaCreacion
                });
            }

            return result;
        }

        public async Task<ControlStockCategoriaDto?> GetByIdAsync(int id)
        {
            var query = @"
                SELECT 
                    id_control_stock AS IdControlStock,
                    id_almacen AS IdAlmacen,
                    cantidad_minima AS CantidadMinima,
                    lista_categorias AS ListaCategoriasJson,
                    fecha_creacion AS FechaCreacion
                FROM ControlStockCategoria
                WHERE id_control_stock = @Id
            ";

            using var connection = _context.CreateConnection();
            var item = await connection.QuerySingleOrDefaultAsync<ControlStockCategoria>(query, new { Id = id });

            if (item is null) return null;

            return new ControlStockCategoriaDto
            {
                IdControlStock = item.IdControlStock,
                IdAlmacen = item.IdAlmacen,
                CantidadMinima = item.CantidadMinima,
                ListaCategorias = !string.IsNullOrEmpty(item.ListaCategoriasJson)
                    ? JsonConvert.DeserializeObject<List<int>>(item.ListaCategoriasJson) ?? new List<int>()
                    : new List<int>(),
                FechaCreacion = item.FechaCreacion
            };
        }

        public async Task<int> CreateAsync(CreateControlStockCategoriaDto dto)
        {
            var query = @"
                INSERT INTO ControlStockCategoria (id_almacen, cantidad_minima, lista_categorias)
                VALUES (@IdAlmacen, @CantidadMinima, @ListaCategoriasJson);
                SELECT CAST(SCOPE_IDENTITY() as int);
            ";

            var listaJson = JsonConvert.SerializeObject(dto.ListaCategorias ?? new List<int>());

            using var connection = _context.CreateConnection();
            var id = await connection.QuerySingleAsync<int>(query, new
            {
                dto.IdAlmacen,
                dto.CantidadMinima,
                ListaCategoriasJson = listaJson
            });

            return id;
        }

        public async Task<bool> UpdateAsync(int id, UpdateControlStockCategoriaDto dto)
        {
            var query = @"
                UPDATE ControlStockCategoria
                SET id_almacen = @IdAlmacen,
                    cantidad_minima = @CantidadMinima,
                    lista_categorias = @ListaCategoriasJson
                WHERE id_control_stock = @Id
            ";

            var listaJson = JsonConvert.SerializeObject(dto.ListaCategorias ?? new List<int>());

            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new
            {
                Id = id,
                dto.IdAlmacen,
                dto.CantidadMinima,
                ListaCategoriasJson = listaJson
            });

            return affectedRows > 0;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var query = "DELETE FROM ControlStockCategoria WHERE id_control_stock = @Id";
            using var connection = _context.CreateConnection();
            var affectedRows = await connection.ExecuteAsync(query, new { Id = id });

            return affectedRows > 0;
        }
    }
}
