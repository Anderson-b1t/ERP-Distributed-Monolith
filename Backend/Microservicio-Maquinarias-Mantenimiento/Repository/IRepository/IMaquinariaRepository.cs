using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IMaquinariaRepository
    {
        Task<int> CreateNuevaMaquinaria(CreateBienesDto dto, string user);
        Task<IEnumerable<MaquinariaDto>> ListadoMaquinaria();
     
    }
}
