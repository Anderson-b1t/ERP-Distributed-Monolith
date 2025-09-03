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
        public async Task<IEnumerable<MaquinariaDto>> ListadoMaquinaria() {
            var query = "SELECT * FROM bienes WHERE id_categoria = 2";
            using var conexion = _context.CreateConnection();
            var Listadomaquinas = await conexion.QueryAsync<MaquinariaDto>(query);
            foreach (var b in Listadomaquinas)
            {
                if (b.Imagen != null && b.Imagen.Length > 0)
                    b.ImagenBase64 = Convert.ToBase64String(b.Imagen);
            }
            return Listadomaquinas;
        }
    }
}
