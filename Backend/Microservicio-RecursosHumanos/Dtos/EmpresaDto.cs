namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class EmpresaDto
    {
        public int Id_Empresa { get; set; }

        public string Ruc { get; set; } = string.Empty;

        public string Nombre { get; set; } = string.Empty;

        public string? Direccion { get; set; }
    }

    public class CreateEmpresaDto
    {
        public string Ruc { get; set; } = string.Empty;

        public string Nombre { get; set; } = string.Empty;

        public string? Direccion { get; set; }
    }
    public class UpdateEmpresaDto : CreateEmpresaDto
    {
        public int Id_Empresa { get; set; }
    }


}
