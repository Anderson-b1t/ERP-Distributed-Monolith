using Microservicio_Maquinarias_Mantenimiento.Dtos;
using Microservicio_Maquinarias_Mantenimiento.Repository.IRepository;
using MicroservicioMaquinariasMantenimiento.Data;
using Dapper;

namespace Microservicio_Maquinarias_Mantenimiento.Repository
{
    public class MaquinariaRepository: IMaquinariaRepository
    {
        private readonly DapperContext _context;
        public MaquinariaRepository(DapperContext con) {
            _context = con;
        
        }
        //public async Task<IEnumerable<MaquinariaDto>> ListadoMaquinaria() {

        //    try
        //    {
        //        var query = "SELECT * FROM bienes WHERE id_categoria = @CategoriaId";

        //        using var conexion = _context.CreateConnection();

        //        var parametros = new { CategoriaId = 2 };
        //        var bienes = await conexion.QueryAsync<bienes>(query, parametros);

        //        var listaMaquinas = new List<MaquinariaDto>();

        //        foreach (var bien in bienes)
        //        {
        //            var maquina = new MaquinariaDto
        //            {
        //                Id_Bienes = bien.id_bienes,
        //                Nombre = bien.nombre,
        //                Marca = bien.marca,
        //                Codigo = bien.codigo,
        //                Descripcion = bien.descripcion,
        //                Imagen = bien.imagen
        //            };

        //            if (maquina.Imagen != null && maquina.Imagen.Length > 0)
        //            {
        //                maquina.ImagenBase64 = Convert.ToBase64String(maquina.Imagen);
        //            }

        //            listaMaquinas.Add(maquina);
        //        }

        //        return listaMaquinas;
        //    }
        //    catch (Exception ex)
        //    {
        //        Console.WriteLine($"Error al obtener maquinaria: {ex.Message}");
        //        return new List<MaquinariaDto>();
        //    }
        //}
    }
}
