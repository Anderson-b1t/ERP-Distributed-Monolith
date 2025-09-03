using System;
using System.Collections.Generic;

namespace Microservicio_Maquinarias_Mantenimiento.Models;

public partial class ConsumoRepuesto
{
    public int IdConRepuestos { get; set; }

    public int IdAsignacionBien { get; set; }

    public int IdBienes { get; set; }

    public int Cantidad { get; set; }

    public DateOnly Fecha { get; set; }

    public string? Observaciones { get; set; }
}
