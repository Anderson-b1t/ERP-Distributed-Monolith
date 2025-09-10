using Microservicio_Maquinarias_Mantenimiento.Dtos;

namespace Microservicio_Maquinarias_Mantenimiento.Repository.IRepository
{
    public interface IMaquinariaRepository
    {
        Task<int> CreateNuevaMaquinaria(CreateBienesDto dto);
        Task<IEnumerable<MaquinariaDto>> ListadoMaquinaria();
     
    }
}
