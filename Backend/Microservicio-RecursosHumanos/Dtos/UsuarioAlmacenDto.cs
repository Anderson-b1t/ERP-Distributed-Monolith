namespace Microservicio_RecursosHumanos.Dtos
{
    public class UsuarioAlmacenDto
    {
        public int IdUsuario { get; set; }  
        public int IdAlmacen { get; set; }
    }

    public class CrearUsuarioAlmacenRequest
    {
        public int IdUsuario { get; set; }
        public int IdAlmacen { get; set; }
    }

    public class ActualizarUsuarioAlmacenRequest
    {
        public int IdAlmacen { get; set; }
    }
}
