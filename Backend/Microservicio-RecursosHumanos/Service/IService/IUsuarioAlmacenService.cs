namespace Microservicio_RecursosHumanos.Service.IService
{
    public interface IUsuarioAlmacenService
    {
        Task<int> CrearAsignacionAsync(int idUsuario, int idAlmacen);
        Task<int?> ObtenerAlmacenPorUsuarioAsync(int idUsuario);
        Task<bool> ActualizarAlmacenAsync(int idUsuario, int idAlmacen);
    }
}
