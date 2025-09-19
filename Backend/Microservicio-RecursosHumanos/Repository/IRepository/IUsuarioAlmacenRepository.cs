namespace Microservicio_RecursosHumanos.Repository.IRepository
{
    public interface IUsuarioAlmacenRepository
    {
        Task<int> CrearAsync(int idUsuario, int idAlmacen);
        Task<int?> ObtenerAlmacenPorUsuarioAsync(int idUsuario);
        Task<bool> ActualizarAlmacenAsync(int idUsuario, int idAlmacen);
    }
}
