using System;
using System.Collections.Generic;

namespace Microservicio_Maquinarias_Mantenimiento.Models;

public partial class ConsumoCombustible
{
    public int IdConConbustible { get; set; }

    public int IdAsignacionBien { get; set; }

    public int IdBienes { get; set; }

    public decimal CantidadAsignada { get; set; }

    public DateOnly Fecha { get; set; }

    public string? Ruta { get; set; }

    public string? Observaciones { get; set; }
}
