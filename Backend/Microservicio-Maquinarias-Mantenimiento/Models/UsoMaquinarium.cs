using System;
using System.Collections.Generic;

namespace Microservicio_Maquinarias_Mantenimiento.Models;

public partial class UsoMaquinarium
{
    public int IdUso { get; set; }

    public int IdBienes { get; set; }

    public DateOnly Fecha { get; set; }

    public decimal? HorasUso { get; set; }

    public decimal? Kilometraje { get; set; }

    public decimal? ConsumoCombustible { get; set; }

    public string? Operador { get; set; }
}
