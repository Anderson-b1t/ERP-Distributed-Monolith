namespace Microservicio_Inventarios_Bienes.Dtos
{
    public class PlanillaDto
    {
        public int Id_Planilla { get; set; }

        public int Id_Empleado { get; set; }

        public decimal Sueldo { get; set; }

        public byte Mes { get; set; }  // TINYINT en SQL = byte en C#

        public short Anio { get; set; }  // SMALLINT en SQL = short en C#

        public string Tipo_Pago { get; set; } = string.Empty;  // 'DNI' o 'RUC'

        public int? Id_Empresa { get; set; }
    }
    public class CreatePlanillaDto
    {
        public int Id_Empleado { get; set; }

        public decimal Sueldo { get; set; }

        public byte Mes { get; set; }

        public short Anio { get; set; }

        public string Tipo_Pago { get; set; } = string.Empty;

        public int? Id_Empresa { get; set; }
    }
    public class UpdatePlanillaDto : CreatePlanillaDto
    {
        public int Id_Planilla { get; set; }
    }


}
