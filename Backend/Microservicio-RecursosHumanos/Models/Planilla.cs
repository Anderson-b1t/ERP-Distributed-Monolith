namespace Microservicio_Inventarios_Bienes.Models
{
    public class Planilla
    {
        public int Id_Planilla { get; set; }

        public int Id_Empleado { get; set; }

        public decimal Sueldo { get; set; }

        public byte Mes { get; set; }  // TINYINT en SQL = byte en C#

        public short Anio { get; set; }  // SMALLINT en SQL = short en C#

        public string Tipo_Pago { get; set; } = string.Empty;  // 'DNI' o 'RUC'

        public int? Id_Empresa { get; set; }
    }

}
